export const API_BASE = 'http://localhost:8080';

export const getDefaultHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
    };
};

export const TIMEOUT_CONFIG = {
    REQUEST_TIMEOUT: 30000, 
};

export default {
    API_BASE,
    getDefaultHeaders,
    TIMEOUT_CONFIG,
};