/**
 * Item List Page (Inventory)
 * 
 * Shows all inventory items with search, low-stock badges, and edit/delete.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';

export default function ItemList() {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const { data } = await API.get('/items');
            setItems(data);
        } catch (err) {
            toast.error('Failed to load items');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete item "${name}"?`)) return;
        try {
            await API.delete(`/items/${id}`);
            setItems((prev) => prev.filter((item) => item._id !== id));
            toast.success('Item deleted');
        } catch (err) {
            toast.error('Failed to delete item');
        }
    };

    const filtered = items.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
    );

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
                    <h1 className="page-title">{t('inventory')}</h1>
                    <p className="page-subtitle">{items.length} items in stock</p>
                </div>
                <Link to="/inventory/add" className="btn-primary" id="add-item-btn">
                    + {t('add_item')}
                </Link>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
                <input
                    type="text"
                    className="input pl-10"
                    placeholder={`${t('search')} items...`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    id="search-items"
                />
            </div>

            {/* Items Grid (mobile-friendly cards instead of table) */}
            {filtered.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filtered.map((item) => {
                        const isLow = item.quantity <= item.lowStockThreshold;
                        return (
                            <div key={item._id} className={`card relative ${isLow ? 'border-red-200 bg-red-50/30' : ''}`}>
                                {isLow && (
                                    <div className="absolute top-3 right-3">
                                        <span className="badge-danger text-[10px]">{t('low_stock')}</span>
                                    </div>
                                )}
                                <h3 className="font-semibold text-gray-800 pr-20 mb-3">{item.name}</h3>
                                <div className="space-y-1.5 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">{t('price')}</span>
                                        <span className="font-medium text-gray-800">₹{item.price.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">{t('quantity')}</span>
                                        <span className={`font-medium ${isLow ? 'text-red-600' : 'text-gray-800'}`}>
                                            {item.quantity} {item.unit}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Alert at</span>
                                        <span className="text-gray-400">{item.lowStockThreshold} {item.unit}</span>
                                    </div>
                                </div>
                                <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                                    <Link to={`/inventory/edit/${item._id}`} className="btn-secondary text-xs py-1.5 px-3 flex-1">
                                        {t('edit')}
                                    </Link>
                                    <button onClick={() => handleDelete(item._id, item.name)} className="btn-danger text-xs py-1.5 px-3">
                                        {t('delete')}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="card text-center py-12">
                    <p className="text-gray-400">{search ? 'No items match your search' : 'No items yet. Add your first!'}</p>
                </div>
            )}
        </div>
    );
}
