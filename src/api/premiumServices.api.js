import api from '../lib/axios.js';

export const listPremiumServices = () => api.get('/api/premium-services').then((r) => r.data);
export const createPremiumService = (payload) => api.post('/api/premium-services', payload).then((r) => r.data);
export const updatePremiumService = (id, payload) => api.put(`/api/premium-services/${id}`, payload).then((r) => r.data);
export const deletePremiumService = (id) => api.delete(`/api/premium-services/${id}`).then((r) => r.data);

export default { listPremiumServices, createPremiumService, updatePremiumService, deletePremiumService };
