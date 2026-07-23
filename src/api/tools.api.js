import api from '../lib/axios.js';

export const listTools = (params) => api.get('/api/tools', { params }).then((r) => r.data);
export const getTool = (slug) => api.get(`/api/tools/${slug}`).then((r) => r.data);
export const visitTool = (id) => api.post(`/api/tools/${id}/visit`).then((r) => r.data);
export const createTool = (payload) => api.post('/api/tools', payload).then((r) => r.data);
export const updateTool = (id, payload) => api.put(`/api/tools/${id}`, payload).then((r) => r.data);
export const deleteTool = (id) => api.delete(`/api/tools/${id}`).then((r) => r.data);

export const listToolReviews = (toolId, params) => api.get(`/api/tools/${toolId}/reviews`, { params }).then((r) => r.data);
export const submitToolReview = (toolId, payload) => api.post(`/api/tools/${toolId}/reviews`, payload).then((r) => r.data);

export default { listTools, getTool, visitTool, createTool, updateTool, deleteTool, listToolReviews, submitToolReview };
