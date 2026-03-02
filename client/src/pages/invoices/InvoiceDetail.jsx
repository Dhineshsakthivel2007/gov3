/**
 * Invoice Detail Page
 * 
 * View a single invoice, mark paid/unpaid, and download PDF.
 */

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../api';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';

export default function InvoiceDetail() {
    const { id } = useParams();
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    useEffect(() => {
        fetchInvoice();
    }, [id]);

    const fetchInvoice = async () => {
        try {
            const { data } = await API.get(`/invoices/${id}`);
            setInvoice(data);
        } catch (err) {
            toast.error('Invoice not found');
        } finally {
            setLoading(false);
        }
    };

    // Toggle paid/unpaid status
    const toggleStatus = async () => {
        const newStatus = invoice.status === 'paid' ? 'unpaid' : 'paid';
        try {
            const { data } = await API.patch(`/invoices/${id}/status`, { status: newStatus });
            setInvoice(data);
            toast.success(`Invoice marked as ${newStatus}`);
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    // Download PDF
    const downloadPDF = async () => {
        try {
            const token = localStorage.getItem('smartmod_token');
            const response = await fetch(`/api/invoices/${id}/pdf`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${invoice?.invoiceNumber || 'invoice'}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success('PDF downloaded!');
        } catch (err) {
            toast.error('Failed to download PDF');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
        );
    }

    if (!invoice) {
        return <div className="text-center py-12 text-gray-400">Invoice not found</div>;
    }

    return (
        <div className="max-w-3xl mx-auto animate-fade-in-up">
            {/* Back link */}
            <Link to="/invoices" className="text-sm text-primary-600 hover:text-primary-700 font-medium mb-4 inline-block">
                ← Back to Invoices
            </Link>

            {/* Invoice Card */}
            <div className="card">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">{invoice.invoiceNumber}</h1>
                        <p className="text-sm text-gray-500">
                            Created on {new Date(invoice.createdAt).toLocaleDateString('en-IN', {
                                year: 'numeric', month: 'long', day: 'numeric',
                            })}
                        </p>
                    </div>
                    <span className={`text-lg font-semibold ${invoice.status === 'paid' ? 'badge-success' : 'badge-warning'} px-4 py-1.5`}>
                        {invoice.status === 'paid' ? '✓ ' + t('paid') : '○ ' + t('unpaid')}
                    </span>
                </div>

                {/* Customer Info */}
                <div className="p-4 bg-gray-50 rounded-xl mb-6">
                    <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Bill To</p>
                    <p className="font-semibold text-gray-800">{invoice.customer?.name}</p>
                    {invoice.customer?.phone && <p className="text-sm text-gray-600">{invoice.customer.phone}</p>}
                    {invoice.customer?.email && <p className="text-sm text-gray-600">{invoice.customer.email}</p>}
                    {invoice.customer?.address && <p className="text-sm text-gray-600">{invoice.customer.address}</p>}
                </div>

                {/* Items Table */}
                <div className="overflow-x-auto mb-6">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <th className="text-left py-2 px-3 text-gray-500 font-medium">Item</th>
                                <th className="text-right py-2 px-3 text-gray-500 font-medium">Qty</th>
                                <th className="text-right py-2 px-3 text-gray-500 font-medium">{t('price')}</th>
                                <th className="text-right py-2 px-3 text-gray-500 font-medium">{t('total')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoice.items.map((item, i) => (
                                <tr key={i} className="border-b border-gray-50">
                                    <td className="py-3 px-3 font-medium text-gray-800">{item.itemName}</td>
                                    <td className="py-3 px-3 text-right text-gray-600">{item.quantity}</td>
                                    <td className="py-3 px-3 text-right text-gray-600">₹{item.price.toLocaleString()}</td>
                                    <td className="py-3 px-3 text-right font-medium text-gray-800">₹{item.total.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="border-t-2 border-gray-200">
                                <td colSpan="3" className="py-3 px-3 text-right font-semibold text-gray-700">Grand Total</td>
                                <td className="py-3 px-3 text-right text-xl font-bold text-gray-900">₹{invoice.total.toLocaleString()}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* Notes */}
                {invoice.notes && (
                    <div className="p-3 bg-amber-50 rounded-xl mb-6 text-sm text-amber-800">
                        <span className="font-medium">Notes:</span> {invoice.notes}
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <button
                        onClick={toggleStatus}
                        className={invoice.status === 'paid' ? 'btn-secondary flex-1' : 'btn-primary flex-1'}
                        id="toggle-status-btn"
                    >
                        {invoice.status === 'paid' ? 'Mark as Unpaid' : '✓ Mark as Paid'}
                    </button>
                    <button onClick={downloadPDF} className="btn-secondary flex-1" id="download-pdf-btn">
                        📄 {t('download_pdf')}
                    </button>
                </div>
            </div>
        </div>
    );
}
