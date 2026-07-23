import api from '../lib/axios.js';

export const listFavorites = (params) => api.get('/api/favorites', { params }).then((r) => r.data);
export const addFavorite = (toolId) => api.post(`/api/favorites/${toolId}`).then((r) => r.data);
export const removeFavorite = (toolId) => api.delete(`/api/favorites/${toolId}`).then((r) => r.data);

export default { listFavorites, addFavorite, removeFavorite };
