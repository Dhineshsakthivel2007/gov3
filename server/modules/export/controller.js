/**
 * Export Controller
 * 
 * Exports data as CSV files.
 * Supports: customers, items, invoices
 * 
 * GET /api/export/:type (type = customers | items | invoices)
 */

const { Parser } = require('json2csv');
const Customer = require('../crm/model');
const Item = require('../inventory/model');
const Invoice = require('../billing/model');

const exportData = async (req, res) => {
    try {
        const { type } = req.params;
        const userId = req.user._id;
        let data;
        let fields;

        switch (type) {
            case 'customers':
                data = await Customer.find({ createdBy: userId }).lean();
                fields = ['name', 'phone', 'email', 'address', 'createdAt'];
                break;

            case 'items':
                data = await Item.find({ createdBy: userId }).lean();
                fields = ['name', 'price', 'quantity', 'unit', 'lowStockThreshold', 'createdAt'];
                break;

            case 'invoices':
                data = await Invoice.find({ createdBy: userId }).populate('customer', 'name').lean();
                // Flatten the customer name for CSV
                data = data.map((inv) => ({
                    invoiceNumber: inv.invoiceNumber,
                    customerName: inv.customer?.name || 'N/A',
                    subtotal: inv.subtotal,
                    total: inv.total,
                    status: inv.status,
                    itemCount: inv.items.length,
                    createdAt: inv.createdAt,
                }));
                fields = ['invoiceNumber', 'customerName', 'subtotal', 'total', 'status', 'itemCount', 'createdAt'];
                break;

            default:
                return res.status(400).json({ message: 'Invalid export type. Use: customers, items, or invoices' });
        }

        // Convert JSON data to CSV
        const parser = new Parser({ fields });
        const csv = parser.parse(data);

        // Send as downloadable CSV file
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=smartmod_${type}_export.csv`);
        res.send(csv);
    } catch (error) {
        res.status(500).json({ message: 'Export failed', error: error.message });
    }
};

module.exports = { exportData };
