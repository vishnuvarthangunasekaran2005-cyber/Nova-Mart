import axios from 'axios';

// In dev: Vite proxy handles /api → localhost:5000
// In production (Render static site): uses the full backend URL
const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('novamart_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('novamart_token');
      localStorage.removeItem('novamart_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
