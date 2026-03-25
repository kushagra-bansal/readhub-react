import axios from 'axios';
import { setCredentials, logout } from '../store/authSlice';

const API_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || 'http://localhost:3000/api';

export const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true // Crucial for sending the HttpOnly refresh cookie
});

let store;
export const injectStore = (_store) => {
    store = _store;
};

let refreshPromise = null;

export const silentRefresh = async () => {
    if (!refreshPromise) {
        refreshPromise = axios.post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true }).finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
};

// Request Interceptor: Attach Access Token to every request
api.interceptors.request.use((config) => {
    if (store) {
        const token = store.getState().auth.token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Response Interceptor: Catch 401 erros and silently refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If error is 401, not a retry yet, and not the refresh endpoint itself
        if (error.response?.status === 401 && !originalRequest._retry && originalRequest.url !== '/auth/refresh') {
            originalRequest._retry = true;
            try {
                const response = await silentRefresh();
                const newAccessToken = response.data.accessToken;

                store.dispatch(setCredentials({ accessToken: newAccessToken }));
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

                // Retry the original failed request
                return api(originalRequest);
            } catch (refreshError) {
                // Refresh token is expired or invalid. Force logout.
                store.dispatch(logout());
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export const fetchArticles = async ({ page = 1, limit = 20, search = '', source = '' }) => {
    try {
        const params = new URLSearchParams({ page, limit });

        if (search) params.append('search', search);
        if (source) params.append('source', source);

        const response = await api.get(`/articles?${params.toString()}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching articles:', error);
        throw error;
    }
};