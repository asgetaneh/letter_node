// client/src/api/client.js
import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:5000/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && token !== 'undefined' && token !== 'null') {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Keep the auto-logout commented for now so we can read the 401 error
     
    // if (err.response?.status === 401 && !window.location.pathname.startsWith('/login')) {
    //   localStorage.removeItem('token');
    //   localStorage.removeItem('user');
    //   window.location.href = '/login';
    // }
    
    return Promise.reject(err);  // ← UNCOMMENT THIS
  }
);

export default api;