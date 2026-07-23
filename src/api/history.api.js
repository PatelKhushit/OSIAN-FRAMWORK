import api from '../lib/axios.js';

export const getHistory = (params) => api.get('/api/history', { params }).then((r) => r.data);
export const clearHistory = () => api.delete('/api/history').then((r) => r.data);

export default { getHistory, clearHistory };
