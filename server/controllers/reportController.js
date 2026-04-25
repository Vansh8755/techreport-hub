const Report = require('../models/Report');
const Category = require('../models/Category');
const { cloudinary } = require('../config/cloudinary');

// @desc    Upload a report
// @route   POST /api/reports/upload
// @access  Private
const uploadReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }
    const { title, abstract, author, technologies, domain, category, keywords, year, githubLink, demoLink } = req.body;
    const techArray = technologies ? (Array.isArray(technologies) ? technologies : technologies.split(',').map(t => t.trim())) : [];
    const keywordsArray = keywords ? (Array.isArray(keywords) ? keywords : keywords.split(',').map(k => k.trim().toLowerCase())) : [];

    const report = await Report.create({
      title, abstract, author,
      technologies: techArray,
      domain, category,
      keywords: keywordsArray,
      year: parseInt(year),
      fileUrl: req.file.path,
      filePublicId: req.file.filename,
      githubLink, demoLink,
      uploadedBy: req.user.id,
      status: req.user.role === 'admin' ? 'approved' : 'pending'
    });

    await Category.findByIdAndUpdate(category, { $inc: { reportCount: 1 } });
    await report.populate(['category', 'uploadedBy'], 'name email');

    res.status(201).json({ success: true, message: 'Report uploaded successfully', report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all approved reports with search/filter/pagination
// @route   GET /api/reports
// @access  Public
const getReports = async (req, res) => {
  try {
    const { search, domain, category, technology, sort = 'recent', page = 1, limit = 12 } = req.query;
    const query = { status: 'approved' };

    if (search) {
      query.$text = { $search: search };
    }
    if (domain) query.domain = domain;
    if (category) query.category = category;
    if (technology) query.technologies = { $in: [technology] };

    let sortOption = {};
    if (sort === 'recent') sortOption = { createdAt: -1 };
    else if (sort === 'views') sortOption = { views: -1 };
    else if (sort === 'downloads') sortOption = { downloads: -1 };
    else if (sort === 'rating') sortOption = { averageRating: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Report.countDocuments(query);
    const reports = await Report.find(query)
      .populate('category', 'name icon color')
      .populate('uploadedBy', 'name')
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-ratings -filePublicId');

    res.json({
      success: true,
      reports,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single report
// @route   GET /api/reports/:id
// @access  Public
const getReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('category', 'name icon color')
      .populate('uploadedBy', 'name email')
      .populate('ratings.user', 'name avatar');

    if (!report || report.status !== 'approved') {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Get related reports
    const related = await Report.find({
      _id: { $ne: report._id },
      status: 'approved',
      $or: [
        { domain: report.domain },
        { category: report.category },
        { technologies: { $in: report.technologies } }
      ]
    }).limit(4).select('title domain views downloads createdAt').populate('category', 'name icon');

    res.json({ success: true, report, related });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Increment view count
// @route   PUT /api/reports/:id/views
// @access  Public
const incrementViews = async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, views: report.views });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Increment download count
// @route   PUT /api/reports/:id/download
// @access  Public
const incrementDownloads = async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, downloads: report.downloads, fileUrl: report.fileUrl });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update report
// @route   PUT /api/reports/:id
// @access  Private
const updateReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    if (report.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const { technologies, keywords, ...rest } = req.body;
    const updates = { ...rest };
    if (technologies) updates.technologies = Array.isArray(technologies) ? technologies : technologies.split(',').map(t => t.trim());
    if (keywords) updates.keywords = Array.isArray(keywords) ? keywords : keywords.split(',').map(k => k.trim().toLowerCase());
    if (req.user.role !== 'admin') updates.status = 'pending'; // Re-review on edit

    const updated = await Report.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    res.json({ success: true, message: 'Report updated', report: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete report
// @route   DELETE /api/reports/:id
// @access  Private
const deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    if (report.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (report.filePublicId) {
      await cloudinary.uploader.destroy(report.filePublicId, { resource_type: 'raw' });
    }
    await Category.findByIdAndUpdate(report.category, { $inc: { reportCount: -1 } });
    await report.deleteOne();
    res.json({ success: true, message: 'Report deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add rating/review
// @route   POST /api/reports/:id/rating
// @access  Private
const addRating = async (req, res) => {
  try {
    const { rating, review } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    const existingRating = report.ratings.find(r => r.user.toString() === req.user.id);
    if (existingRating) {
      existingRating.rating = rating;
      existingRating.review = review;
    } else {
      report.ratings.push({ user: req.user.id, rating, review });
    }
    report.calcAverageRating();
    await report.save();
    res.json({ success: true, averageRating: report.averageRating });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle bookmark
// @route   POST /api/reports/:id/bookmark
// @access  Private
const toggleBookmark = async (req, res) => {
  try {
    const user = req.user;
    const reportId = req.params.id;
    const isBookmarked = user.bookmarks.includes(reportId);
    if (isBookmarked) {
      user.bookmarks.pull(reportId);
    } else {
      user.bookmarks.push(reportId);
    }
    await user.save();
    res.json({ success: true, bookmarked: !isBookmarked });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get trending reports
// @route   GET /api/reports/trending
// @access  Public
const getTrending = async (req, res) => {
  try {
    const reports = await Report.find({ status: 'approved' })
      .sort({ views: -1, downloads: -1 })
      .limit(6)
      .populate('category', 'name icon color')
      .select('title domain views downloads createdAt');
    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's own reports
// @route   GET /api/reports/my-reports
// @access  Private
const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ uploadedBy: req.user.id })
      .populate('category', 'name icon')
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadReport, getReports, getReport, incrementViews, incrementDownloads,
  updateReport, deleteReport, addRating, toggleBookmark, getTrending, getMyReports
};
