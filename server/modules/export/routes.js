/**
 * Export Routes
 * GET /api/export/:type - Export data as CSV (customers, items, invoices)
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../auth/controller');
const { exportData } = require('./controller');

router.use(protect);
router.get('/:type', exportData);

module.exports = router;
