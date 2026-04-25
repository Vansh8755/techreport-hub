const express = require('express');
const router = express.Router();
const {
  uploadReport, getReports, getReport, incrementViews, incrementDownloads,
  updateReport, deleteReport, addRating, toggleBookmark, getTrending, getMyReports
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');
const { validateReport } = require('../middleware/validationMiddleware');

router.get('/trending', getTrending);
router.get('/my-reports', protect, getMyReports);
router.get('/', getReports);
router.get('/:id', getReport);

router.post('/upload', protect, upload.single('file'), validateReport, uploadReport);
router.put('/:id', protect, updateReport);
router.delete('/:id', protect, deleteReport);
router.put('/:id/views', incrementViews);
router.put('/:id/download', incrementDownloads);
router.post('/:id/rating', protect, addRating);
router.post('/:id/bookmark', protect, toggleBookmark);

module.exports = router;
