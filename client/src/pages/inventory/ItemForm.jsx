/**
 * Item Form Page (Inventory)
 * 
 * Add or edit inventory items.
 * Fields: name, price, quantity, unit, low stock threshold
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../../api';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';

export default function ItemForm() {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [form, setForm] = useState({
        name: '',
        price: '',
        quantity: '',
        unit: 'pcs',
        lowStockThreshold: '5',
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit) {
            API.get(`/items/${id}`)
                .then(({ data }) => setForm({
                    name: data.name,
                    price: String(data.price),
                    quantity: String(data.quantity),
                    unit: data.unit,
                    lowStockThreshold: String(data.lowStockThreshold),
                }))
                .catch(() => toast.error('Item not found'));
        }
    }, [id, isEdit]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const payload = {
            ...form,
            price: Number(form.price),
            quantity: Number(form.quantity),
            lowStockThreshold: Number(form.lowStockThreshold),
        };
        try {
            if (isEdit) {
                await API.put(`/items/${id}`, payload);
                toast.success('Item updated!');
            } else {
                await API.post('/items', payload);
                toast.success('Item added!');
            }
            navigate('/inventory');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save item');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-lg mx-auto animate-fade-in-up">
            <h1 className="page-title">{isEdit ? `${t('edit')} Item` : t('add_item')}</h1>
            <p className="page-subtitle mb-6">{isEdit ? 'Update item details' : 'Add a new product to your inventory'}</p>

            <div className="card">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="label">{t('name')} *</label>
                        <input id="name" name="name" className="input" placeholder="Item name" value={form.name} onChange={handleChange} required />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="price" className="label">{t('price')} (₹) *</label>
                            <input id="price" name="price" type="number" min="0" step="0.01" className="input" placeholder="0.00" value={form.price} onChange={handleChange} required />
                        </div>
                        <div>
                            <label htmlFor="quantity" className="label">{t('quantity')} *</label>
                            <input id="quantity" name="quantity" type="number" min="0" className="input" placeholder="0" value={form.quantity} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="unit" className="label">Unit</label>
                            <select id="unit" name="unit" className="input" value={form.unit} onChange={handleChange}>
                                <option value="pcs">Pieces (pcs)</option>
                                <option value="kg">Kilograms (kg)</option>
                                <option value="litre">Litre</option>
                                <option value="box">Box</option>
                                <option value="pack">Pack</option>
                                <option value="bottle">Bottle</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="lowStockThreshold" className="label">{t('low_stock')} Alert</label>
                            <input id="lowStockThreshold" name="lowStockThreshold" type="number" min="0" className="input" placeholder="5" value={form.lowStockThreshold} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="submit" disabled={loading} className="btn-primary flex-1" id="save-item-btn">
                            {loading ? 'Saving...' : t('save')}
                        </button>
                        <button type="button" onClick={() => navigate('/inventory')} className="btn-secondary">
                            {t('cancel')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
