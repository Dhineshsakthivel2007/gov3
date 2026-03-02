/**
 * Invoice List Page
 * 
 * Shows all invoices with status badges and quick actions.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';

export default function InvoiceList() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const { data } = await API.get('/invoices');
            setInvoices(data);
        } catch (err) {
            toast.error('Failed to load invoices');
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

    return (
        <div className="space-y-6 animate-fade-in-up">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="page-title">{t('invoices')}</h1>
                    <p className="page-subtitle">{invoices.length} total invoices</p>
                </div>
                <Link to="/invoices/create" className="btn-primary" id="create-invoice-btn">
                    + {t('create_invoice')}
                </Link>
            </div>

            {/* Invoice Table */}
            <div className="card p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="text-left py-3 px-4 text-gray-500 font-medium">Invoice #</th>
                                <th className="text-left py-3 px-4 text-gray-500 font-medium">Customer</th>
                                <th className="text-left py-3 px-4 text-gray-500 font-medium hidden sm:table-cell">Date</th>
                                <th className="text-right py-3 px-4 text-gray-500 font-medium">{t('total')}</th>
                                <th className="text-center py-3 px-4 text-gray-500 font-medium">Status</th>
                                <th className="text-center py-3 px-4 text-gray-500 font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoices.length > 0 ? (
                                invoices.map((inv) => (
                                    <tr key={inv._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                        <td className="py-3 px-4 font-medium text-gray-800">{inv.invoiceNumber}</td>
                                        <td className="py-3 px-4 text-gray-600">{inv.customer?.name || 'N/A'}</td>
                                        <td className="py-3 px-4 text-gray-500 hidden sm:table-cell">
                                            {new Date(inv.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="py-3 px-4 text-right font-medium text-gray-800">₹{inv.total?.toLocaleString()}</td>
                                        <td className="py-3 px-4 text-center">
                                            <span className={inv.status === 'paid' ? 'badge-success' : 'badge-warning'}>
                                                {inv.status === 'paid' ? t('paid') : t('unpaid')}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-center">
                                            <Link
                                                to={`/invoices/${inv._id}`}
                                                className="text-primary-600 hover:text-primary-700 font-medium text-xs"
                                            >
                                                View →
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-gray-400">
                                        No invoices yet. Create your first one!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Export button */}
            <div className="flex justify-end">
                <a
                    href="/api/export/invoices"
                    target="_blank"
                    onClick={(e) => {
                        e.preventDefault();
                        const token = localStorage.getItem('smartmod_token');
                        fetch('/api/export/invoices', { headers: { Authorization: `Bearer ${token}` } })
                            .then(res => res.blob())
                            .then(blob => {
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = 'smartmod_invoices_export.csv';
                                a.click();
                                URL.revokeObjectURL(url);
                                toast.success('Invoices exported as CSV!');
                            })
                            .catch(() => toast.error('Export failed'));
                    }}
                    className="btn-secondary text-xs"
                >
                    📥 {t('export_data')} (CSV)
                </a>
            </div>
        </div>
    );
}
