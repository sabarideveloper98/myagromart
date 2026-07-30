import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to attach JWT auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('agromart_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling unauthenticated 401 status
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if token is invalid or expired
      const token = localStorage.getItem('agromart_token');
      if (token) {
        localStorage.removeItem('agromart_token');
        localStorage.removeItem('agromart_user');
        window.dispatchEvent(new Event('storage'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
