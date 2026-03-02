/**
 * Customer Form Page
 * 
 * Handles both adding and editing customers.
 * If an :id parameter is present, it loads existing data for editing.
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../../api';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';

export default function CustomerForm() {
    const { id } = useParams(); // If set, we're editing an existing customer
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [form, setForm] = useState({
        name: '',
        phone: '',
        email: '',
        address: '',
    });
    const [loading, setLoading] = useState(false);

    // Load existing customer data if editing
    useEffect(() => {
        if (isEdit) {
            API.get(`/customers/${id}`)
                .then(({ data }) => setForm({ name: data.name, phone: data.phone, email: data.email, address: data.address }))
                .catch(() => toast.error('Customer not found'));
        }
    }, [id, isEdit]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isEdit) {
                await API.put(`/customers/${id}`, form);
                toast.success('Customer updated!');
            } else {
                await API.post('/customers', form);
                toast.success('Customer added!');
            }
            navigate('/customers');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save customer');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-lg mx-auto animate-fade-in-up">
            <h1 className="page-title">{isEdit ? `${t('edit')} Customer` : t('add_customer')}</h1>
            <p className="page-subtitle mb-6">{isEdit ? 'Update customer details' : 'Fill in the customer details below'}</p>

            <div className="card">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="label">{t('name')} *</label>
                        <input id="name" name="name" className="input" placeholder="Customer name" value={form.name} onChange={handleChange} required />
                    </div>

                    <div>
                        <label htmlFor="phone" className="label">{t('phone')}</label>
                        <input id="phone" name="phone" className="input" placeholder="Phone number" value={form.phone} onChange={handleChange} />
                    </div>

                    <div>
                        <label htmlFor="email" className="label">{t('email')}</label>
                        <input id="email" name="email" type="email" className="input" placeholder="Email address" value={form.email} onChange={handleChange} />
                    </div>

                    <div>
                        <label htmlFor="address" className="label">{t('address')}</label>
                        <textarea id="address" name="address" className="input" rows="2" placeholder="Full address" value={form.address} onChange={handleChange} />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="submit" disabled={loading} className="btn-primary flex-1" id="save-customer-btn">
                            {loading ? 'Saving...' : t('save')}
                        </button>
                        <button type="button" onClick={() => navigate('/customers')} className="btn-secondary">
                            {t('cancel')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
