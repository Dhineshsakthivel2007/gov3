/**
 * Pricing Page
 * 
 * Shows Free vs Pro plan comparison (demo only).
 */

import { useLanguage } from '../context/LanguageContext';

const plans = [
    {
        name: 'Free',
        price: '₹0',
        period: '/month',
        description: 'Perfect for getting started',
        color: 'border-gray-200',
        btnClass: 'btn-secondary',
        btnText: 'Current Plan',
        features: [
            { text: 'Up to 50 customers', included: true },
            { text: 'Up to 100 items', included: true },
            { text: 'Basic invoicing', included: true },
            { text: 'Dashboard', included: true },
            { text: 'CSV Export', included: true },
            { text: 'Email support', included: true },
            { text: 'Multiple users', included: false },
            { text: 'GST reports', included: false },
            { text: 'Custom branding', included: false },
            { text: 'API access', included: false },
        ],
    },
    {
        name: 'Pro',
        price: '₹499',
        period: '/month',
        description: 'For growing businesses',
        color: 'border-primary-500 ring-2 ring-primary-100',
        btnClass: 'btn-primary',
        btnText: 'Upgrade to Pro',
        popular: true,
        features: [
            { text: 'Unlimited customers', included: true },
            { text: 'Unlimited items', included: true },
            { text: 'Advanced invoicing', included: true },
            { text: 'Dashboard + Analytics', included: true },
            { text: 'CSV + PDF Export', included: true },
            { text: 'Priority support', included: true },
            { text: 'Up to 5 users', included: true },
            { text: 'GST reports', included: true },
            { text: 'Custom branding', included: true },
            { text: 'API access', included: true },
        ],
    },
];

export default function Pricing() {
    const { t } = useLanguage();

    return (
        <div className="space-y-8 animate-fade-in-up">
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto">
                <h1 className="page-title text-3xl">{t('pricing')}</h1>
                <p className="page-subtitle mt-2">
                    Start free, upgrade when you're ready. Simple, transparent pricing for growing SMEs.
                </p>
            </div>

            {/* Plans */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                {plans.map((plan, i) => (
                    <div key={i} className={`card relative ${plan.color}`}>
                        {/* Popular badge */}
                        {plan.popular && (
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                <span className="bg-primary-600 text-white text-xs font-medium px-3 py-1 rounded-full shadow">
                                    Most Popular
                                </span>
                            </div>
                        )}

                        {/* Plan info */}
                        <div className="text-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800">{plan.name}</h2>
                            <p className="text-sm text-gray-500 mt-1">{plan.description}</p>
                            <div className="mt-4">
                                <span className="text-4xl font-extrabold text-gray-900">{plan.price}</span>
                                <span className="text-gray-400 text-sm">{plan.period}</span>
                            </div>
                        </div>

                        {/* Features */}
                        <ul className="space-y-3 mb-6">
                            {plan.features.map((feature, j) => (
                                <li key={j} className="flex items-center gap-2 text-sm">
                                    {feature.included ? (
                                        <svg className="w-4 h-4 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                        </svg>
                                    ) : (
                                        <svg className="w-4 h-4 text-gray-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    )}
                                    <span className={feature.included ? 'text-gray-700' : 'text-gray-400'}>{feature.text}</span>
                                </li>
                            ))}
                        </ul>

                        {/* CTA */}
                        <button className={`${plan.btnClass} w-full py-3`}>
                            {plan.btnText}
                        </button>
                    </div>
                ))}
            </div>

            {/* FAQ hint */}
            <div className="text-center py-4">
                <p className="text-sm text-gray-400">
                    All prices in INR. No hidden fees. Cancel anytime.
                </p>
            </div>
        </div>
    );
}
