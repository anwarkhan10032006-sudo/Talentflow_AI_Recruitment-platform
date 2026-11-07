const express = require('express');
const router = express.Router();
const { protect, requireEmployee } = require('../middleware/auth');
const { getEmployeeOverview } = require('../controllers/employeeOverviewController');

router.use(protect);
router.use(requireEmployee);

router.get('/', getEmployeeOverview);

module.exports = router;
