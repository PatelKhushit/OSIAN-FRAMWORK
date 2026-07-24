import api from '../lib/axios.js';

export const getMe = () => api.get('/api/users/me').then((r) => r.data);
export const updateMe = (payload) => api.put('/api/users/me', payload).then((r) => r.data);
export const changePassword = (payload) => api.put('/api/users/me/password', payload).then((r) => r.data);
export const deactivateMe = () => api.delete('/api/users/me').then((r) => r.data);

export const listUsers = (params) => api.get('/api/users', { params }).then((r) => r.data);
export const getUser = (id) => api.get(`/api/users/${id}`).then((r) => r.data);
export const updateUser = (id, payload) => api.put(`/api/users/${id}`, payload).then((r) => r.data);
export const resetUserPassword = (id, newPassword) => api.put(`/api/users/${id}/password`, { newPassword }).then((r) => r.data);
export const deleteUser = (id) => api.delete(`/api/users/${id}`).then((r) => r.data);

export default { getMe, updateMe, changePassword, deactivateMe, listUsers, getUser, updateUser, resetUserPassword, deleteUser };
