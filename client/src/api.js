/**
 * API Client (Axios)
 * 
 * Creates an Axios instance pre-configured with:
 * - Base URL pointing to our backend
 * - JWT token injection via interceptor
 * 
 * All API calls in the app should use this instead of raw axios.
 */

import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Before every request, attach the JWT token if available
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('smartmod_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default API;
