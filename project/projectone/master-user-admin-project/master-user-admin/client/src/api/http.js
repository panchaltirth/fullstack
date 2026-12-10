import axios from 'axios';

export const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 15000 });

http.interceptors.request.use((config) => {
  config.headers['X-Client'] = 'master-user-admin';
  return config;
});

http.interceptors.response.use(
  response => response,
  error => {
    const message = error.response?.data?.message || (error.code === 'ERR_CANCELED' ? 'Request cancelled' : 'Network request failed');
    error.userMessage = message;
    return Promise.reject(error);
  }
);
