import axios from 'axios';
import toast from 'react-hot-toast';

/*
 ┌─────────────────────────────────────────────────┐
 │  Architecture Microservices AGRI-INTEL IA       │
 │                                                  │
 │  Frontend React  ──►  API Gateway :4000          │
 │                           │                      │
 │                  ┌────────┴────────┐             │
 │                  ▼                 ▼             │
 │         Auth Svc :4001    Climat Svc :4002       │
 │         AI/ML Svc :4003   Market Svc :4004       │
 │         Alert Svc :4005                          │
 └─────────────────────────────────────────────────┘
*/

const GATEWAY = process.env.REACT_APP_API_GATEWAY || 'http://localhost:4000/api';

const api = axios.create({
  baseURL: GATEWAY,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Inject JWT on every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('agri_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

// Handle errors globally
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const status = err.response?.status;
    const msg    = err.response?.data?.message || err.message;
    if (status === 401) {
      localStorage.removeItem('agri_token');
      window.location.href = '/login';
    } else if (status === 403) {
      toast.error('Accès non autorisé');
    } else if (status >= 500) {
      toast.error('Erreur serveur — Réessayez plus tard');
    } else if (msg && status !== 422) {
      toast.error(msg);
    }
    return Promise.reject(err);
  }
);

export default api;
