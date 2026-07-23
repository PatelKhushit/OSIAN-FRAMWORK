import api from '../lib/axios.js';

export const updateReview = (id, payload) => api.put(`/api/reviews/${id}`, payload).then((r) => r.data);
export const deleteReview = (id) => api.delete(`/api/reviews/${id}`).then((r) => r.data);
export const listMyReviews = (params) => api.get('/api/reviews/me', { params }).then((r) => r.data);
export const listAllReviews = (params) => api.get('/api/reviews', { params }).then((r) => r.data);
export const approveReview = (id) => api.put(`/api/reviews/${id}/approve`).then((r) => r.data);
export const rejectReview = (id) => api.put(`/api/reviews/${id}/reject`).then((r) => r.data);

export default { updateReview, deleteReview, listMyReviews, listAllReviews, approveReview, rejectReview };
