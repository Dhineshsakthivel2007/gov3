/**
 * Auth Context
 * 
 * Manages authentication state across the app:
 * - user: the logged-in user object (or null)
 * - login: authenticate and store token
 * - register: create account and store token
 * - logout: clear token and user
 * - loading: true while checking auth status on page load
 */

import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On mount, check if there's a saved user in localStorage
    useEffect(() => {
        const savedUser = localStorage.getItem('smartmod_user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch {
                localStorage.removeItem('smartmod_user');
                localStorage.removeItem('smartmod_token');
            }
        }
        setLoading(false);
    }, []);

    // Login function
    const login = async (email, password) => {
        try {
            const { data } = await API.post('/auth/login', { email, password });
            localStorage.setItem('smartmod_token', data.token);
            localStorage.setItem('smartmod_user', JSON.stringify(data));
            setUser(data);
            toast.success('Welcome back!');
            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Login failed';
            toast.error(message);
            return { success: false, message };
        }
    };

    // Register function
    const register = async (name, email, password) => {
        try {
            const { data } = await API.post('/auth/register', { name, email, password });
            localStorage.setItem('smartmod_token', data.token);
            localStorage.setItem('smartmod_user', JSON.stringify(data));
            setUser(data);
            toast.success('Account created successfully!');
            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Registration failed';
            toast.error(message);
            return { success: false, message };
        }
    };

    // Logout function
    const logout = () => {
        localStorage.removeItem('smartmod_token');
        localStorage.removeItem('smartmod_user');
        setUser(null);
        toast.success('Logged out');
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook for easy access to auth context
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
