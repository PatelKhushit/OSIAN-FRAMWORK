import api from '../lib/axios.js';

export const listLogs = (params) => api.get('/api/logs', { params }).then((r) => r.data);
export const getLog = (id) => api.get(`/api/logs/${id}`).then((r) => r.data);

export default { listLogs, getLog };
