const express = require('express');
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const { verifyToken, requireEditor } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads/projects');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'project-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    // Check file type
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Input validation rules
const projectValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title is required and must not exceed 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Description is required and must not exceed 500 characters'),
  body('technologies')
    .optional()
    .isArray()
    .withMessage('Technologies must be an array'),
  body('category')
    .optional()
    .isIn(['cybersecurity', 'development', 'research', 'tool', 'web', 'mobile', 'other'])
    .withMessage('Invalid category'),
  body('githubUrl')
    .optional()
    .matches(/^https?:\/\/github\.com\/[^\/]+\/[^\/]+$/)
    .withMessage('Please provide a valid GitHub URL'),
  body('liveUrl')
    .optional()
    .isURL()
    .withMessage('Please provide a valid URL')
];

// @route   GET /api/projects
// @desc    Get all projects (public)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      category,
      featured,
      search,
      limit = 10,
      page = 1,
      sort = '-createdAt'
    } = req.query;

    let query = { status: 'active' };

    // Add filters
    if (category) query.category = category;
    if (featured === 'true') query.featured = true;
    if (search) {
      query.$text = { $search: search };
    }

    const projects = await Project.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'username');

    const total = await Project.countDocuments(query);

    res.json({
      success: true,
      data: {
        projects,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        }
      }
    });

  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get projects'
    });
  }
});

// @route   GET /api/projects/featured
// @desc    Get featured projects
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 6;
    const projects = await Project.findFeatured(limit);

    res.json({
      success: true,
      data: { projects }
    });
  } catch (error) {
    console.error('Get featured projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get featured projects'
    });
  }
});

// @route   GET /api/projects/:id
// @desc    Get single project
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      status: 'active'
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Increment view count
    await project.incrementViews();

    res.json({
      success: true,
      data: { project }
    });

  } catch (error) {
    console.error('Get project error:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to get project'
    });
  }
});

// @route   POST /api/projects
// @desc    Create new project
// @access  Private/Editor
router.post('/', requireEditor, upload.array('images', 5), projectValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const projectData = {
      ...req.body,
      createdBy: req.user._id,
      images: []
    };

    // Handle uploaded images
    if (req.files && req.files.length > 0) {
      req.files.forEach((file, index) => {
        projectData.images.push({
          url: `/uploads/projects/${file.filename}`,
          alt: req.body.imageAlts ? req.body.imageAlts[index] : `${req.body.title} image ${index + 1}`,
          isPrimary: index === 0 // First image is primary by default
        });
      });
    }

    const project = new Project(projectData);
    await project.save();

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: { project }
    });

  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create project'
    });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private/Editor
router.put('/:id', requireEditor, upload.array('images', 5), projectValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Update project data
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        project[key] = req.body[key];
      }
    });

    // Handle new uploaded images
    if (req.files && req.files.length > 0) {
      req.files.forEach((file, index) => {
        project.images.push({
          url: `/uploads/projects/${file.filename}`,
          alt: req.body.imageAlts ? req.body.imageAlts[index] : `${req.body.title} image ${index + 1}`,
          isPrimary: project.images.length === 0 && index === 0 // Primary if first image
        });
      });
    }

    await project.save();

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: { project }
    });

  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update project'
    });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private/Editor
router.delete('/:id', requireEditor, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Delete associated image files
    if (project.images && project.images.length > 0) {
      project.images.forEach(image => {
        const imagePath = path.join(__dirname, '../uploads/projects', path.basename(image.url));
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      });
    }

    await Project.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });

  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete project'
    });
  }
});

// @route   DELETE /api/projects/:id/images/:imageUrl
// @desc    Delete project image
// @access  Private/Editor
router.delete('/:id/images/:imageFilename', requireEditor, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const imageFilename = req.params.imageFilename;
    const imagePath = path.join(__dirname, '../uploads/projects', imageFilename);

    // Remove from database
    project.images = project.images.filter(img => !img.url.includes(imageFilename));
    await project.save();

    // Delete file from filesystem
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    res.json({
      success: true,
      message: 'Image deleted successfully'
    });

  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete image'
    });
  }
});

// @route   PUT /api/projects/:id/featured
// @desc    Toggle featured status
// @access  Private/Editor
router.put('/:id/featured', requireEditor, async (req, res) => {
  try {
    const { featured } = req.body;

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { featured: Boolean(featured) },
      { new: true }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      message: `Project ${featured ? 'featured' : 'unfeatured'} successfully`,
      data: { project }
    });

  } catch (error) {
    console.error('Toggle featured error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update project featured status'
    });
  }
});

// @route   GET /api/projects/categories/list
// @desc    Get all project categories
// @access  Public
router.get('/categories/list', async (req, res) => {
  try {
    const categories = await Project.distinct('category', { status: 'active' });

    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get categories'
    });
  }
});

module.exports = router;
