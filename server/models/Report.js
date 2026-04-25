const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
    index: true
  },
  abstract: {
    type: String,
    required: [true, 'Abstract is required'],
    maxlength: [2000, 'Abstract cannot exceed 2000 characters']
  },
  author: {
    type: String,
    required: [true, 'Author is required'],
    trim: true
  },
  technologies: [{
    type: String,
    trim: true
  }],
  domain: {
    type: String,
    required: [true, 'Domain is required'],
    enum: ['AI/ML', 'Web Development', 'Cybersecurity', 'Mobile', 'IoT', 'Blockchain', 'Cloud', 'Data Science', 'Other']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  keywords: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: 2000,
    max: new Date().getFullYear()
  },
  fileUrl: {
    type: String,
    required: [true, 'File URL is required']
  },
  filePublicId: {
    type: String
  },
  githubLink: {
    type: String,
    default: ''
  },
  demoLink: {
    type: String,
    default: ''
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  views: {
    type: Number,
    default: 0
  },
  downloads: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  ratings: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5 },
    review: { type: String, maxlength: 500 }
  }],
  averageRating: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// Text index for search
reportSchema.index({
  title: 'text',
  abstract: 'text',
  keywords: 'text',
  technologies: 'text',
  author: 'text'
});

// Index for common queries
reportSchema.index({ domain: 1, status: 1 });
reportSchema.index({ category: 1, status: 1 });
reportSchema.index({ views: -1 });
reportSchema.index({ downloads: -1 });
reportSchema.index({ createdAt: -1 });

// Calculate average rating
reportSchema.methods.calcAverageRating = function() {
  if (this.ratings.length === 0) {
    this.averageRating = 0;
  } else {
    const sum = this.ratings.reduce((acc, r) => acc + r.rating, 0);
    this.averageRating = (sum / this.ratings.length).toFixed(1);
  }
};

module.exports = mongoose.model('Report', reportSchema);
