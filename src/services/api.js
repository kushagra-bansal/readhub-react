import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || 'http://localhost:3000/api';

export const fetchArticles = async ({ page = 1, limit = 20, search = '', source = '' }) => {
    try {
        const params = new URLSearchParams({ page, limit });

        if (search) params.append('search', search);
        if (source) params.append('source', source);

        const response = await axios.get(`${API_BASE_URL}/articles?${params.toString()}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching articles:', error);
        throw error;
    }
};