/**
 * Dashboard Page
 * 
 * Shows 4 stat cards (today sales, total revenue, pending payments, low stock)
 * plus a table of recent invoices and low-stock items list.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();
    const { user } = useAuth();

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const { data: res } = await API.get('/dashboard');
            setData(res);
        } catch (err) {
            console.error('Dashboard fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
        );
    }

    const stats = [
        {
            label: t('today_sales'),
            value: `₹${data?.todaySales?.total?.toLocaleString() || 0}`,
            sub: `${data?.todaySales?.count || 0} invoices`,
            color: 'from-blue-500 to-blue-600',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                </svg>
            ),
        },
        {
            label: t('total_revenue'),
            value: `₹${data?.totalRevenue?.toLocaleString() || 0}`,
            sub: 'All time',
            color: 'from-emerald-500 to-emerald-600',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
        },
        {
            label: t('pending_payments'),
            value: `₹${data?.pendingPayments?.total?.toLocaleString() || 0}`,
            sub: `${data?.pendingPayments?.count || 0} unpaid`,
            color: 'from-amber-500 to-orange-500',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
        },
        {
            label: t('low_stock'),
            value: data?.lowStockItems?.length || 0,
            sub: 'items',
            color: 'from-red-500 to-rose-500',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
            ),
        },
    ];

    return (
        <div className="space-y-6 animate-fade-in-up">
            {/* Page Header */}
            <div>
                <h1 className="page-title">{t('welcome')}, {user?.name} 👋</h1>
                <p className="page-subtitle">Here's what's happening with your business today</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <div key={i} className="card relative overflow-hidden group">
                        <div className={`absolute -top-4 -right-4 w-20 h-20 rounded-full bg-gradient-to-br ${stat.color} opacity-10 group-hover:opacity-20 transition-opacity`} />
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                                <p className="text-xs text-gray-400 mt-1">{stat.sub}</p>
                            </div>
                            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-sm`}>
                                {stat.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Two-column layout: Recent Invoices + Low Stock */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Invoices */}
                <div className="lg:col-span-2 card">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-800">Recent Invoices</h2>
                        <Link to="/invoices" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                            View all →
                        </Link>
                    </div>

                    {data?.recentInvoices?.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="text-left py-2 px-3 text-gray-500 font-medium">Invoice</th>
                                        <th className="text-left py-2 px-3 text-gray-500 font-medium">Customer</th>
                                        <th className="text-right py-2 px-3 text-gray-500 font-medium">Amount</th>
                                        <th className="text-center py-2 px-3 text-gray-500 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.recentInvoices.map((inv) => (
                                        <tr key={inv._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                            <td className="py-3 px-3 font-medium text-gray-800">
                                                <Link to={`/invoices/${inv._id}`} className="hover:text-primary-600">
                                                    {inv.invoiceNumber}
                                                </Link>
                                            </td>
                                            <td className="py-3 px-3 text-gray-600">{inv.customer?.name || 'N/A'}</td>
                                            <td className="py-3 px-3 text-right font-medium text-gray-800">₹{inv.total?.toLocaleString()}</td>
                                            <td className="py-3 px-3 text-center">
                                                <span className={inv.status === 'paid' ? 'badge-success' : 'badge-warning'}>
                                                    {inv.status === 'paid' ? t('paid') : t('unpaid')}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-400 text-sm text-center py-8">No invoices yet. Create your first one!</p>
                    )}
                </div>

                {/* Low Stock Alert */}
                <div className="card">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">{t('low_stock')} ⚠️</h2>
                    {data?.lowStockItems?.length > 0 ? (
                        <div className="space-y-3">
                            {data.lowStockItems.map((item) => (
                                <div key={item._id} className="flex items-center justify-between p-3 bg-red-50 rounded-xl">
                                    <div>
                                        <p className="text-sm font-medium text-gray-800">{item.name}</p>
                                        <p className="text-xs text-gray-500">Threshold: {item.lowStockThreshold} {item.unit}</p>
                                    </div>
                                    <div className="badge-danger">
                                        {item.quantity} {item.unit}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-400 text-sm text-center py-8">All items are well stocked! 🎉</p>
                    )}
                </div>
            </div>
        </div>
    );
}
