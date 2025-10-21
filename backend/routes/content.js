const express = require('express');
const { body, validationResult } = require('express-validator');
const { verifyToken, requireEditor } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Configure multer for content uploads (profile pictures, certificates, etc.)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads/content');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'content-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit for content files
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and document files are allowed!'));
    }
  }
});

// In-memory content storage (in production, use MongoDB collection)
let siteContent = {
  hero: {
    title: "Manpreet Singh",
    subtitle: "Cybersecurity Analyst & Developer",
    description: "Passionate about cybersecurity and ethical hacking. SOC Analyst with expertise in threat detection, penetration testing, and secure web development.",
    avatar: "/me.png",
    resume: "/manpreet_resume_soc.pdf"
  },
  about: {
    bio: "I'm an aspiring cybersecurity analyst with a strong foundation in computer science and a passion for understanding how systems work and how to protect them. My journey in technology has been driven by curiosity and a desire to make the digital world safer.",
    stats: {
      projects: "7+",
      certification: "SOC",
      availability: "24/7"
    },
    certificateImage: "/socbootcamp.webp"
  },
  skills: {
    cybersecurity: [
      "Penetration Testing",
      "Threat Analysis",
      "SIEM Tools",
      "Network Security",
      "Vulnerability Assessment",
      "Incident Response"
    ],
    development: [
      "Python",
      "JavaScript",
      "React",
      "Node.js",
      "TypeScript",
      "SQL"
    ],
    tools: [
      "Linux",
      "Docker",
      "AWS",
      "Git",
      "Metasploit",
      "Wireshark"
    ]
  },
  contact: {
    email: "singhmanpreet@cyberservices.com",
    location: "United Kingdom",
    socialLinks: {
      github: "https://github.com/Insane-khalsa-998",
      linkedin: "https://www.linkedin.com/in/manpreet-singh-263548221",
      tryhackme: "https://tryhackme.com/p/5587085"
    }
  },
  seo: {
    title: "Manpreet Singh - Cybersecurity Analyst & Developer",
    description: "Professional cybersecurity analyst and developer specializing in penetration testing, threat analysis, and secure web development. SOC certified with expertise in modern security tools and practices.",
    keywords: "cybersecurity, penetration testing, SOC analyst, ethical hacking, web development, security consultant"
  }
};

// @route   GET /api/content
// @desc    Get all site content
// @access  Public
router.get('/', async (req, res) => {
  try {
    res.json({
      success: true,
      data: { content: siteContent }
    });
  } catch (error) {
    console.error('Get content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get site content'
    });
  }
});

// @route   GET /api/content/:section
// @desc    Get specific section content
// @access  Public
router.get('/:section', async (req, res) => {
  try {
    const { section } = req.params;

    if (!siteContent[section]) {
      return res.status(404).json({
        success: false,
        message: 'Content section not found'
      });
    }

    res.json({
      success: true,
      data: { content: siteContent[section] }
    });

  } catch (error) {
    console.error('Get content section error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get content section'
    });
  }
});

// @route   PUT /api/content/:section
// @desc    Update site content section
// @access  Private/Editor
router.put('/:section', requireEditor, [
  body('data').notEmpty().withMessage('Content data is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { section } = req.params;
    const { data } = req.body;

    if (!siteContent[section]) {
      return res.status(404).json({
        success: false,
        message: 'Content section not found'
      });
    }

    // Update the content section
    siteContent[section] = { ...siteContent[section], ...data };

    res.json({
      success: true,
      message: `${section} content updated successfully`,
      data: { content: siteContent[section] }
    });

  } catch (error) {
    console.error('Update content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update content'
    });
  }
});

// @route   POST /api/content/upload
// @desc    Upload content files (profile pictures, certificates, etc.)
// @access  Private/Editor
router.post('/upload', requireEditor, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const fileUrl = `/uploads/content/${req.file.filename}`;
    const fileInfo = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      url: fileUrl,
      size: req.file.size,
      mimetype: req.file.mimetype,
      uploadDate: new Date()
    };

    res.json({
      success: true,
      message: 'File uploaded successfully',
      data: { file: fileInfo }
    });

  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload file'
    });
  }
});

// @route   DELETE /api/content/files/:filename
// @desc    Delete uploaded file
// @access  Private/Editor
router.delete('/files/:filename', requireEditor, async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, '../uploads/content', filename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Delete file
    fs.unlinkSync(filePath);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });

  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file'
    });
  }
});

// @route   PUT /api/content/hero/avatar
// @desc    Update hero avatar
// @access  Private/Editor
router.put('/hero/avatar', requireEditor, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No avatar file uploaded'
      });
    }

    const oldAvatar = siteContent.hero.avatar;
    if (oldAvatar && oldAvatar !== '/me.png') {
      // Delete old avatar file if it's not the default
      const oldPath = path.join(__dirname, '../uploads/content', path.basename(oldAvatar));
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    // Update avatar URL
    siteContent.hero.avatar = `/uploads/content/${req.file.filename}`;

    res.json({
      success: true,
      message: 'Avatar updated successfully',
      data: { avatar: siteContent.hero.avatar }
    });

  } catch (error) {
    console.error('Avatar update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update avatar'
    });
  }
});

// @route   PUT /api/content/about/certificate
// @desc    Update about section certificate
// @access  Private/Editor
router.put('/about/certificate', requireEditor, upload.single('certificate'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No certificate file uploaded'
      });
    }

    const oldCertificate = siteContent.about.certificateImage;
    if (oldCertificate && oldCertificate !== '/socbootcamp.webp') {
      // Delete old certificate file if it's not the default
      const oldPath = path.join(__dirname, '../uploads/content', path.basename(oldCertificate));
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    // Update certificate URL
    siteContent.about.certificateImage = `/uploads/content/${req.file.filename}`;

    res.json({
      success: true,
      message: 'Certificate updated successfully',
      data: { certificate: siteContent.about.certificateImage }
    });

  } catch (error) {
    console.error('Certificate update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update certificate'
    });
  }
});

// @route   GET /api/content/files
// @desc    List all uploaded files
// @access  Private/Editor
router.get('/files/list', requireEditor, async (req, res) => {
  try {
    const contentDir = path.join(__dirname, '../uploads/content');

    if (!fs.existsSync(contentDir)) {
      return res.json({
        success: true,
        data: { files: [] }
      });
    }

    const files = fs.readdirSync(contentDir).map(filename => {
      const filePath = path.join(contentDir, filename);
      const stats = fs.statSync(filePath);

      return {
        filename,
        url: `/uploads/content/${filename}`,
        size: stats.size,
        uploadDate: stats.mtime,
        type: path.extname(filename).substring(1)
      };
    });

    res.json({
      success: true,
      data: { files }
    });

  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to list files'
    });
  }
});

module.exports = router;
