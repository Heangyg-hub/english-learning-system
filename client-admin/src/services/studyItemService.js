import api from './api';

export const studyItemService = {
  getAll: (params) => api.get('/study-items', { params }),
  create: (data) => api.post('/study-items', data),
  update: (id, data) => api.put(`/study-items/${id}`, data),
  delete: (id) => api.delete(`/study-items/${id}`),
};
