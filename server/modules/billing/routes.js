/**
 * Invoice Routes (Billing Module)
 * 
 * GET    /api/invoices            - List all invoices
 * POST   /api/invoices            - Create an invoice
 * GET    /api/invoices/:id        - Get one invoice
 * PATCH  /api/invoices/:id/status - Update paid/unpaid status
 * GET    /api/invoices/:id/pdf    - Download invoice as PDF
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../auth/controller');
const {
    createInvoice,
    getInvoices,
    getInvoiceById,
    updateInvoiceStatus,
    downloadInvoicePDF,
} = require('./controller');

router.use(protect);

router.route('/').get(getInvoices).post(createInvoice);
router.get('/:id', getInvoiceById);
router.patch('/:id/status', updateInvoiceStatus);
router.get('/:id/pdf', downloadInvoicePDF);

module.exports = router;
