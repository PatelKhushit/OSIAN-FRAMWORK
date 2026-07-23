import api from '../lib/axios.js';

export const globalSearch = (q) => api.get('/api/search', { params: { q } }).then((r) => r.data);

export default { globalSearch };
