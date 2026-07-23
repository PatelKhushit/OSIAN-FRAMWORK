import api from '../lib/axios.js';

export const listCategories = () => api.get('/api/categories').then((r) => r.data);
export const getCategory = (slug, params) => api.get(`/api/categories/${slug}`, { params }).then((r) => r.data);
export const createCategory = (payload) => api.post('/api/categories', payload).then((r) => r.data);
export const updateCategory = (id, payload) => api.put(`/api/categories/${id}`, payload).then((r) => r.data);
export const deleteCategory = (id) => api.delete(`/api/categories/${id}`).then((r) => r.data);

export default { listCategories, getCategory, createCategory, updateCategory, deleteCategory };
