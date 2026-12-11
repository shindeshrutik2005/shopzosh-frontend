import axios from 'axios';
import store from '../Redux/store';
import { logout } from '../Redux/Auth/Action';

export const API_BASE_URL = 'http://localhost:5454';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined'
    ? window.localStorage.getItem('jwt')
    : null;

  config.headers = config.headers || {};

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';

    // Handle 403 Forbidden on admin API endpoints
    // This occurs when JWT token has insufficient authorities (e.g., stale token from before role change)
    if (status === 403 && url.includes('/api/')) {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('jwt');
      }
      store.dispatch(logout());
      // Redirect to admin login if on admin page
      if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login';
      }
    }

    return Promise.reject(error);
  }
);

export { api };