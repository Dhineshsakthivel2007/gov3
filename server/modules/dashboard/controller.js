/**
 * Dashboard Controller
 * 
 * Aggregates key business metrics:
 * - Today's sales total
 * - Total revenue (all time)
 * - Pending (unpaid) invoice count and total
 * - Low stock items
 */

const Invoice = require('../billing/model');
const Item = require('../inventory/model');

const getDashboardData = async (req, res) => {
    try {
        const userId = req.user._id;

        // Get start and end of today
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        // Today's sales: sum of all invoice totals created today
        const todaySales = await Invoice.aggregate([
            {
                $match: {
                    createdBy: userId,
                    createdAt: { $gte: todayStart, $lte: todayEnd },
                },
            },
            { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
        ]);

        // Total revenue: sum of all paid invoice totals
        const totalRevenue = await Invoice.aggregate([
            {
                $match: {
                    createdBy: userId,
                    status: 'paid',
                },
            },
            { $group: { _id: null, total: { $sum: '$total' } } },
        ]);

        // Pending payments: count and sum of all unpaid invoices
        const pendingPayments = await Invoice.aggregate([
            {
                $match: {
                    createdBy: userId,
                    status: 'unpaid',
                },
            },
            { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
        ]);

        // Low stock items: items where quantity <= lowStockThreshold
        const lowStockItems = await Item.find({
            createdBy: userId,
            $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
        }).select('name quantity lowStockThreshold unit');

        // Recent invoices (last 5)
        const recentInvoices = await Invoice.find({ createdBy: userId })
            .populate('customer', 'name')
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            todaySales: {
                total: todaySales[0]?.total || 0,
                count: todaySales[0]?.count || 0,
            },
            totalRevenue: totalRevenue[0]?.total || 0,
            pendingPayments: {
                total: pendingPayments[0]?.total || 0,
                count: pendingPayments[0]?.count || 0,
            },
            lowStockItems,
            recentInvoices,
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch dashboard data', error: error.message });
    }
};

module.exports = { getDashboardData };
