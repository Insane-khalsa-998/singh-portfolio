const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Project title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Project description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  longDescription: {
    type: String,
    trim: true,
    maxlength: [5000, 'Long description cannot exceed 5000 characters']
  },
  technologies: [{
    type: String,
    trim: true,
    maxlength: [50, 'Technology name cannot exceed 50 characters']
  }],
  githubUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\/github\.com\/[^\/]+\/[^\/]+$/, 'Please provide a valid GitHub URL']
  },
  liveUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please provide a valid URL']
  },
  images: [{
    url: {
      type: String,
      required: true,
      trim: true
    },
    alt: {
      type: String,
      trim: true,
      maxlength: [100, 'Alt text cannot exceed 100 characters']
    },
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  category: {
    type: String,
    enum: ['cybersecurity', 'development', 'research', 'tool', 'web', 'mobile', 'other'],
    default: 'cybersecurity'
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'archived', 'in-progress'],
    default: 'active'
  },
  featured: {
    type: Boolean,
    default: false
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    default: null
  },
  role: {
    type: String,
    trim: true,
    maxlength: [100, 'Role cannot exceed 100 characters']
  },
  features: [{
    type: String,
    trim: true,
    maxlength: [200, 'Feature description cannot exceed 200 characters']
  }],
  challenges: [{
    type: String,
    trim: true,
    maxlength: [300, 'Challenge description cannot exceed 300 characters']
  }],
  solutions: [{
    type: String,
    trim: true,
    maxlength: [300, 'Solution description cannot exceed 300 characters']
  }],
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  },
  viewCount: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    default: 'intermediate'
  },
  estimatedHours: {
    type: Number,
    min: [1, 'Estimated hours must be at least 1'],
    max: [1000, 'Estimated hours cannot exceed 1000']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
projectSchema.index({ title: 'text', description: 'text', technologies: 'text' });
projectSchema.index({ category: 1, status: 1 });
projectSchema.index({ featured: -1, createdAt: -1 });
projectSchema.index({ slug: 1 });

// Virtual for duration
projectSchema.virtual('duration').get(function() {
  if (this.startDate && this.endDate) {
    return Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24)); // days
  }
  return null;
});

// Pre-save middleware to generate slug
projectSchema.pre('save', function(next) {
  if (this.isModified('title') || this.isNew) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  }
  next();
});

// Static method to find featured projects
projectSchema.statics.findFeatured = function(limit = 6) {
  return this.find({ featured: true, status: 'active' })
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to find by category
projectSchema.statics.findByCategory = function(category, limit = 10) {
  return this.find({ category, status: 'active' })
    .sort({ featured: -1, createdAt: -1 })
    .limit(limit);
};

// Static method to search projects
projectSchema.statics.search = function(query, limit = 20) {
  return this.find(
    {
      $text: { $search: query },
      status: 'active'
    },
    { score: { $meta: 'textScore' } }
  )
  .sort({ score: { $meta: 'textScore' } })
  .limit(limit);
};

// Instance method to increment view count
projectSchema.methods.incrementViews = function() {
  this.viewCount += 1;
  return this.save();
};

// Instance method to add image
projectSchema.methods.addImage = function(imageUrl, alt = '', isPrimary = false) {
  // If this is primary, set all others to non-primary
  if (isPrimary) {
    this.images.forEach(img => img.isPrimary = false);
  }

  this.images.push({
    url: imageUrl,
    alt: alt,
    isPrimary: isPrimary
  });

  return this.save();
};

// Instance method to remove image
projectSchema.methods.removeImage = function(imageUrl) {
  this.images = this.images.filter(img => img.url !== imageUrl);
  return this.save();
};

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;
