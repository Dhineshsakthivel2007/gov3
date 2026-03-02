/**
 * Dashboard Routes
 * GET /api/dashboard - Get dashboard metrics
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../auth/controller');
const { getDashboardData } = require('./controller');

router.use(protect);
router.get('/', getDashboardData);

module.exports = router;
