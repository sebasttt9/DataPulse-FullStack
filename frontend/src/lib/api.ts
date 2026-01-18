import axios from 'axios';
import { TOKEN_STORAGE_KEY, UNAUTHORIZED_EVENT, USER_STORAGE_KEY } from '../context/auth.constants';

const determineBaseURL = () => {
    if (import.meta.env.VITE_API_URL) {
        return import.meta.env.VITE_API_URL;
    }

    if (import.meta.env.PROD && typeof window !== 'undefined') {
        return `${window.location.origin.replace(/\/$/, '')}/api`;
    }

    return 'http://localhost:3000/api';
};

const apiClient = axios.create({
    baseURL: determineBaseURL(),
    timeout: 10000,
});

apiClient.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
        if (token) {
            config.headers = config.headers ?? {};
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            console.error('API error', error.response.status, error.response.data);
            if (error.response.status === 401 && typeof window !== 'undefined') {
                window.localStorage.removeItem(TOKEN_STORAGE_KEY);
                window.localStorage.removeItem(USER_STORAGE_KEY);
                window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
            }
        } else {
            console.error('Network error', error.message);
        }
        return Promise.reject(error);
    }
);

export default apiClient;
