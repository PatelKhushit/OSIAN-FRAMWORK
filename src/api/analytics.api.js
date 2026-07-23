import api from '../lib/axios.js';

export const getOverview = () => api.get('/api/analytics/overview').then((r) => r.data);
export const getToolAnalytics = (params) => api.get('/api/analytics/tools', { params }).then((r) => r.data);
export const getUserGrowth = (params) => api.get('/api/analytics/users', { params }).then((r) => r.data);

export default { getOverview, getToolAnalytics, getUserGrowth };
