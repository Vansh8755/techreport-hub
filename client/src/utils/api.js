import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);

// Reports
export const uploadReport = (formData) => API.post('/reports/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const getReports = (params) => API.get('/reports', { params });
export const getReport = (id) => API.get(`/reports/${id}`);
export const updateReport = (id, data) => API.put(`/reports/${id}`, data);
export const deleteReport = (id) => API.delete(`/reports/${id}`);
export const incrementViews = (id) => API.put(`/reports/${id}/views`);
export const incrementDownloads = (id) => API.put(`/reports/${id}/download`);
export const addRating = (id, data) => API.post(`/reports/${id}/rating`, data);
export const toggleBookmark = (id) => API.post(`/reports/${id}/bookmark`);
export const getTrending = () => API.get('/reports/trending');
export const getMyReports = () => API.get('/reports/my-reports');

// Categories
export const getCategories = () => API.get('/categories');
export const createCategory = (data) => API.post('/categories', data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);

// Admin
export const getAdminDashboard = () => API.get('/admin/dashboard');
export const getAdminUsers = (params) => API.get('/admin/users', { params });
export const toggleUserStatus = (id) => API.put(`/admin/users/${id}/toggle`);
export const getAdminReports = (params) => API.get('/admin/reports', { params });
export const updateReportStatus = (id, status) => API.put(`/admin/reports/${id}/status`, { status });

// User
export const getBookmarks = () => API.get('/users/bookmarks');

export default API;
