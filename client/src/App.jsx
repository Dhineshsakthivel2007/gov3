/**
 * App Component — Main Router
 * 
 * Defines all application routes.
 * Public routes: Login, Register
 * Protected routes: Dashboard, Customers, Inventory, Invoices, Modules, Pricing
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

// Layout
import Layout from './components/Layout';

// Public pages
import Login from './pages/Login';
import Register from './pages/Register';

// Protected pages
import Dashboard from './pages/Dashboard';
import CustomerList from './pages/customers/CustomerList';
import CustomerForm from './pages/customers/CustomerForm';
import ItemList from './pages/inventory/ItemList';
import ItemForm from './pages/inventory/ItemForm';
import InvoiceList from './pages/invoices/InvoiceList';
import InvoiceCreate from './pages/invoices/InvoiceCreate';
import InvoiceDetail from './pages/invoices/InvoiceDetail';
import ComingSoon from './pages/ComingSoon';
import Pricing from './pages/Pricing';

/**
 * ProtectedRoute — Redirects to /login if the user is not logged in.
 */
function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
        );
    }

    return user ? children : <Navigate to="/login" />;
}

/**
 * PublicRoute — Redirects to / if already logged in.
 */
function PublicRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) return null;
    return user ? <Navigate to="/" /> : children;
}

export default function App() {
    return (
        <LanguageProvider>
            <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

                {/* Protected Routes — wrapped in Layout */}
                <Route
                    element={
                        <ProtectedRoute>
                            <Layout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/customers" element={<CustomerList />} />
                    <Route path="/customers/add" element={<CustomerForm />} />
                    <Route path="/customers/edit/:id" element={<CustomerForm />} />
                    <Route path="/inventory" element={<ItemList />} />
                    <Route path="/inventory/add" element={<ItemForm />} />
                    <Route path="/inventory/edit/:id" element={<ItemForm />} />
                    <Route path="/invoices" element={<InvoiceList />} />
                    <Route path="/invoices/create" element={<InvoiceCreate />} />
                    <Route path="/invoices/:id" element={<InvoiceDetail />} />
                    <Route path="/modules" element={<ComingSoon />} />
                    <Route path="/pricing" element={<Pricing />} />
                </Route>

                {/* Catch-all redirect */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </LanguageProvider>
    );
}
