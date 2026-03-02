/**
 * Invoice Controller (Billing Module)
 * 
 * Handles invoice creation (with auto stock deduction and total calculation),
 * listing, status updates, and PDF generation.
 */

const Invoice = require('./model');
const Item = require('../inventory/model');
const Customer = require('../crm/model');
const PDFDocument = require('pdfkit');

// Helper: Generate a unique invoice number like INV-20240301-001
const generateInvoiceNumber = async (userId) => {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await Invoice.countDocuments({ createdBy: userId }) + 1;
    return `INV-${dateStr}-${String(count).padStart(3, '0')}`;
};

/**
 * Create a new invoice
 * POST /api/invoices
 * Body: { customerId, items: [{ itemId, quantity }], notes }
 */
const createInvoice = async (req, res) => {
    try {
        const { customerId, items, notes } = req.body;

        // Validate customer exists
        const customer = await Customer.findOne({ _id: customerId, createdBy: req.user._id });
        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        // Build line items and calculate totals
        let subtotal = 0;
        const invoiceItems = [];

        for (const lineItem of items) {
            // Find the item in inventory
            const inventoryItem = await Item.findOne({ _id: lineItem.itemId, createdBy: req.user._id });
            if (!inventoryItem) {
                return res.status(404).json({ message: `Item not found: ${lineItem.itemId}` });
            }

            // Check if enough stock
            if (inventoryItem.quantity < lineItem.quantity) {
                return res.status(400).json({
                    message: `Not enough stock for "${inventoryItem.name}". Available: ${inventoryItem.quantity}`,
                });
            }

            const lineTotal = inventoryItem.price * lineItem.quantity;
            subtotal += lineTotal;

            invoiceItems.push({
                item: inventoryItem._id,
                itemName: inventoryItem.name,
                quantity: lineItem.quantity,
                price: inventoryItem.price,
                total: lineTotal,
            });

            // Deduct stock
            inventoryItem.quantity -= lineItem.quantity;
            await inventoryItem.save();
        }

        const total = subtotal; // No tax in this simple version

        // Generate invoice number
        const invoiceNumber = await generateInvoiceNumber(req.user._id);

        // Create the invoice
        const invoice = await Invoice.create({
            invoiceNumber,
            customer: customer._id,
            items: invoiceItems,
            subtotal,
            total,
            notes: notes || '',
            createdBy: req.user._id,
        });

        // Populate customer info and return
        await invoice.populate('customer', 'name phone email');
        res.status(201).json(invoice);
    } catch (error) {
        res.status(500).json({ message: 'Failed to create invoice', error: error.message });
    }
};

// Get all invoices for this user
const getInvoices = async (req, res) => {
    try {
        const invoices = await Invoice.find({ createdBy: req.user._id })
            .populate('customer', 'name phone email')
            .sort({ createdAt: -1 });
        res.json(invoices);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch invoices', error: error.message });
    }
};

// Get a single invoice by ID
const getInvoiceById = async (req, res) => {
    try {
        const invoice = await Invoice.findOne({ _id: req.params.id, createdBy: req.user._id })
            .populate('customer', 'name phone email address');
        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch invoice', error: error.message });
    }
};

// Update invoice status (paid/unpaid)
const updateInvoiceStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!['paid', 'unpaid'].includes(status)) {
            return res.status(400).json({ message: 'Status must be "paid" or "unpaid"' });
        }
        const invoice = await Invoice.findOneAndUpdate(
            { _id: req.params.id, createdBy: req.user._id },
            { status },
            { new: true }
        ).populate('customer', 'name phone email');

        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update invoice status', error: error.message });
    }
};

/**
 * Generate and download invoice as PDF
 * GET /api/invoices/:id/pdf
 */
const downloadInvoicePDF = async (req, res) => {
    try {
        const invoice = await Invoice.findOne({ _id: req.params.id, createdBy: req.user._id })
            .populate('customer', 'name phone email address');

        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        // Create a new PDF document
        const doc = new PDFDocument({ margin: 50 });

        // Set response headers for PDF download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);

        // Pipe the PDF to the response
        doc.pipe(res);

        // --- PDF Content ---

        // Header
        doc.fontSize(24).font('Helvetica-Bold').text('SmartMod', { align: 'center' });
        doc.fontSize(10).font('Helvetica').text('Digital Adoption Platform for SMEs', { align: 'center' });
        doc.moveDown();

        // Invoice details
        doc.fontSize(16).font('Helvetica-Bold').text(`Invoice: ${invoice.invoiceNumber}`);
        doc.fontSize(10).font('Helvetica');
        doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`);
        doc.text(`Status: ${invoice.status.toUpperCase()}`);
        doc.moveDown();

        // Customer details
        doc.fontSize(12).font('Helvetica-Bold').text('Bill To:');
        doc.fontSize(10).font('Helvetica');
        doc.text(invoice.customer.name);
        if (invoice.customer.phone) doc.text(`Phone: ${invoice.customer.phone}`);
        if (invoice.customer.email) doc.text(`Email: ${invoice.customer.email}`);
        if (invoice.customer.address) doc.text(`Address: ${invoice.customer.address}`);
        doc.moveDown();

        // Items table header
        const tableTop = doc.y;
        doc.font('Helvetica-Bold').fontSize(10);
        doc.text('Item', 50, tableTop, { width: 200 });
        doc.text('Qty', 260, tableTop, { width: 60, align: 'right' });
        doc.text('Price', 330, tableTop, { width: 80, align: 'right' });
        doc.text('Total', 420, tableTop, { width: 80, align: 'right' });

        // Draw a line under the header
        doc.moveTo(50, tableTop + 15).lineTo(500, tableTop + 15).stroke();

        // Items
        let y = tableTop + 25;
        doc.font('Helvetica').fontSize(10);
        for (const item of invoice.items) {
            doc.text(item.itemName, 50, y, { width: 200 });
            doc.text(String(item.quantity), 260, y, { width: 60, align: 'right' });
            doc.text(`₹${item.price.toFixed(2)}`, 330, y, { width: 80, align: 'right' });
            doc.text(`₹${item.total.toFixed(2)}`, 420, y, { width: 80, align: 'right' });
            y += 20;
        }

        // Total line
        doc.moveTo(50, y).lineTo(500, y).stroke();
        y += 10;
        doc.font('Helvetica-Bold').fontSize(12);
        doc.text(`Total: ₹${invoice.total.toFixed(2)}`, 330, y, { width: 170, align: 'right' });

        // Notes
        if (invoice.notes) {
            y += 40;
            doc.font('Helvetica').fontSize(10);
            doc.text(`Notes: ${invoice.notes}`, 50, y);
        }

        // Footer
        doc.fontSize(8).font('Helvetica').text(
            'Generated by SmartMod - Digital Adoption Platform',
            50,
            doc.page.height - 50,
            { align: 'center' }
        );

        // Finalize PDF
        doc.end();
    } catch (error) {
        res.status(500).json({ message: 'Failed to generate PDF', error: error.message });
    }
};

module.exports = { createInvoice, getInvoices, getInvoiceById, updateInvoiceStatus, downloadInvoicePDF };
