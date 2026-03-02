/**
 * Coming Soon Modules Page
 * 
 * Shows the modular architecture concept — active modules and placeholders.
 * Demonstrates the incremental adoption idea central to SmartMod.
 */

import { useLanguage } from '../context/LanguageContext';

const modules = [
    {
        name: 'Sales & Billing',
        tKey: 'billing',
        description: 'Create invoices, track payments, and manage sales',
        status: 'active',
        icon: '💰',
        color: 'from-emerald-400 to-emerald-600',
    },
    {
        name: 'Inventory',
        tKey: 'inventory',
        description: 'Track items, manage stock, and get low-stock alerts',
        status: 'active',
        icon: '📦',
        color: 'from-blue-400 to-blue-600',
    },
    {
        name: 'Customer Management',
        tKey: 'customers',
        description: 'Store customer info, track interactions, and build relationships',
        status: 'active',
        icon: '👥',
        color: 'from-purple-400 to-purple-600',
    },
    {
        name: 'HR & Payroll',
        tKey: 'coming_soon',
        description: 'Manage employees, attendance, and payroll',
        status: 'coming_soon',
        icon: '🧑‍💼',
        color: 'from-gray-300 to-gray-400',
    },
    {
        name: 'Reports & Analytics',
        tKey: 'coming_soon',
        description: 'Business insights, sales reports, and analytics dashboards',
        status: 'coming_soon',
        icon: '📊',
        color: 'from-gray-300 to-gray-400',
    },
    {
        name: 'Expense Tracker',
        tKey: 'coming_soon',
        description: 'Track daily expenses, manage budgets, and control costs',
        status: 'coming_soon',
        icon: '🧾',
        color: 'from-gray-300 to-gray-400',
    },
    {
        name: 'GST Filing',
        tKey: 'coming_soon',
        description: 'Auto-generate GST reports and simplify tax compliance',
        status: 'coming_soon',
        icon: '🏛️',
        color: 'from-gray-300 to-gray-400',
    },
    {
        name: 'Online Store',
        tKey: 'coming_soon',
        description: 'Sell products online with a simple e-commerce storefront',
        status: 'coming_soon',
        icon: '🛒',
        color: 'from-gray-300 to-gray-400',
    },
];

export default function ComingSoon() {
    const { t } = useLanguage();

    return (
        <div className="space-y-6 animate-fade-in-up">
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto">
                <h1 className="page-title text-3xl">{t('modules')}</h1>
                <p className="page-subtitle mt-2">
                    SmartMod grows with your business. Start with what you need today,
                    add more modules as you grow. No pressure, no complexity. 🌱
                </p>
            </div>

            {/* Module Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {modules.map((mod, i) => (
                    <div
                        key={i}
                        className={`card relative overflow-hidden transition-all duration-300 ${mod.status === 'coming_soon' ? 'opacity-70 grayscale-[30%]' : 'hover:scale-[1.02]'
                            }`}
                    >
                        {/* Gradient accent */}
                        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${mod.color}`} />

                        {/* Status badge */}
                        <div className="absolute top-3 right-3">
                            {mod.status === 'active' ? (
                                <span className="badge-success text-[10px]">Active</span>
                            ) : (
                                <span className="badge-info text-[10px]">{t('coming_soon')}</span>
                            )}
                        </div>

                        {/* Icon */}
                        <div className="text-3xl mb-3">{mod.icon}</div>

                        {/* Info */}
                        <h3 className="font-semibold text-gray-800 mb-1">{mod.name}</h3>
                        <p className="text-xs text-gray-500 leading-relaxed">{mod.description}</p>

                        {/* Action */}
                        {mod.status === 'active' && (
                            <div className="mt-4 pt-3 border-t border-gray-100">
                                <span className="text-xs text-emerald-600 font-medium">✓ Included in your plan</span>
                            </div>
                        )}
                        {mod.status === 'coming_soon' && (
                            <div className="mt-4 pt-3 border-t border-gray-100">
                                <span className="text-xs text-gray-400">{t('coming_soon')}</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Bottom CTA */}
            <div className="text-center py-8">
                <p className="text-gray-500 text-sm">
                    Want a module that's not listed? <span className="text-primary-600 font-medium">Let us know!</span>
                </p>
            </div>
        </div>
    );
}
