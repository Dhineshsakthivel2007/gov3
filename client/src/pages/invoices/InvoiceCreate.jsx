/**
 * Create Invoice Page
 * 
 * Select a customer, add multiple items with quantities,
 * auto-calculate totals, and submit the invoice.
 * Stock is automatically deducted on the backend.
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';

export default function InvoiceCreate() {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [customers, setCustomers] = useState([]);
    const [items, setItems] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState('');
    const [lineItems, setLineItems] = useState([{ itemId: '', quantity: 1 }]);
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);

    // Fetch customers and items on mount
    useEffect(() => {
        Promise.all([API.get('/customers'), API.get('/items')])
            .then(([custRes, itemRes]) => {
                setCustomers(custRes.data);
                setItems(itemRes.data);
            })
            .catch(() => toast.error('Failed to load data'));
    }, []);

    // Add a new line item row
    const addLineItem = () => {
        setLineItems([...lineItems, { itemId: '', quantity: 1 }]);
    };

    // Remove a line item row
    const removeLineItem = (index) => {
        if (lineItems.length === 1) return;
        setLineItems(lineItems.filter((_, i) => i !== index));
    };

    // Update a specific line item
    const updateLineItem = (index, field, value) => {
        const updated = [...lineItems];
        updated[index] = { ...updated[index], [field]: value };
        setLineItems(updated);
    };

    // Calculate total from selected items
    const getItemPrice = (itemId) => {
        const item = items.find((i) => i._id === itemId);
        return item ? item.price : 0;
    };

    const getItemName = (itemId) => {
        const item = items.find((i) => i._id === itemId);
        return item ? item.name : '';
    };

    const getItemStock = (itemId) => {
        const item = items.find((i) => i._id === itemId);
        return item ? item.quantity : 0;
    };

    const grandTotal = lineItems.reduce((sum, line) => {
        return sum + getItemPrice(line.itemId) * (parseInt(line.quantity) || 0);
    }, 0);

    // Submit the invoice
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedCustomer) {
            toast.error('Please select a customer');
            return;
        }

        const validItems = lineItems.filter((l) => l.itemId && l.quantity > 0);
        if (validItems.length === 0) {
            toast.error('Please add at least one item');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                customerId: selectedCustomer,
                items: validItems.map((l) => ({ itemId: l.itemId, quantity: parseInt(l.quantity) })),
                notes,
            };
            const { data } = await API.post('/invoices', payload);
            toast.success(`Invoice ${data.invoiceNumber} created!`);
            navigate(`/invoices/${data._id}`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create invoice');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto animate-fade-in-up">
            <h1 className="page-title">{t('create_invoice')}</h1>
            <p className="page-subtitle mb-6">Select a customer and add items to create an invoice</p>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Customer Selection */}
                <div className="card">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Customer</h2>
                    <select
                        className="input"
                        value={selectedCustomer}
                        onChange={(e) => setSelectedCustomer(e.target.value)}
                        required
                        id="select-customer"
                    >
                        <option value="">Select a customer...</option>
                        {customers.map((c) => (
                            <option key={c._id} value={c._id}>{c.name} — {c.phone}</option>
                        ))}
                    </select>
                </div>

                {/* Line Items */}
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-800">Items</h2>
                        <button type="button" onClick={addLineItem} className="btn-secondary text-xs">
                            + Add Item
                        </button>
                    </div>

                    <div className="space-y-3">
                        {lineItems.map((line, index) => (
                            <div key={index} className="flex flex-col sm:flex-row gap-3 p-3 bg-gray-50 rounded-xl">
                                {/* Item selector */}
                                <div className="flex-1">
                                    <select
                                        className="input text-sm"
                                        value={line.itemId}
                                        onChange={(e) => updateLineItem(index, 'itemId', e.target.value)}
                                        required
                                    >
                                        <option value="">Select item...</option>
                                        {items.map((item) => (
                                            <option key={item._id} value={item._id}>
                                                {item.name} — ₹{item.price} (Stock: {item.quantity})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Quantity */}
                                <div className="w-full sm:w-24">
                                    <input
                                        type="number"
                                        min="1"
                                        max={getItemStock(line.itemId)}
                                        className="input text-sm"
                                        placeholder="Qty"
                                        value={line.quantity}
                                        onChange={(e) => updateLineItem(index, 'quantity', e.target.value)}
                                        required
                                    />
                                </div>

                                {/* Line total */}
                                <div className="w-full sm:w-28 flex items-center justify-between sm:justify-end gap-2">
                                    <span className="text-sm font-medium text-gray-800">
                                        ₹{(getItemPrice(line.itemId) * (parseInt(line.quantity) || 0)).toLocaleString()}
                                    </span>
                                    {lineItems.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeLineItem(index)}
                                            className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Grand Total */}
                    <div className="flex justify-end mt-4 pt-4 border-t border-gray-200">
                        <div className="text-right">
                            <p className="text-sm text-gray-500">Grand Total</p>
                            <p className="text-2xl font-bold text-gray-900">₹{grandTotal.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {/* Notes */}
                <div className="card">
                    <label htmlFor="notes" className="label">Notes (optional)</label>
                    <textarea
                        id="notes"
                        className="input"
                        rows="2"
                        placeholder="Any additional notes for this invoice..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />
                </div>

                {/* Submit */}
                <div className="flex gap-3">
                    <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 text-base" id="submit-invoice-btn">
                        {loading ? 'Creating...' : `Create Invoice — ₹${grandTotal.toLocaleString()}`}
                    </button>
                    <button type="button" onClick={() => navigate('/invoices')} className="btn-secondary">
                        {t('cancel')}
                    </button>
                </div>
            </form>
        </div>
    );
}
