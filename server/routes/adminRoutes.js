const express = require('express');
const router = express.Router();
const { getDashboard, getUsers, toggleUserStatus, updateReportStatus, getAllReports } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.put('/users/:id/toggle', toggleUserStatus);
router.get('/reports', getAllReports);
router.put('/reports/:id/status', updateReportStatus);

module.exports = router;
