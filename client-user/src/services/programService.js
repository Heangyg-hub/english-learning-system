import api from './api';

export const programService = {
  getAll: (params) => api.get('/programs', { params: { isActive: true, ...params } }),
  getById: (id) => api.get(`/programs/${id}`),
  getLevels: (programId, params) => api.get(`/programs/${programId}/levels`, { params: { isActive: true, ...params } }),
  reorderLevels: (programId, orderedIds) => api.put(`/programs/${programId}/levels/reorder`, { orderedIds }),

  // Subjects
  getSubjects: (programId, levelId, params) => api.get(`/programs/${programId}/levels/${levelId}/subjects`, { params: { isActive: true, ...params } }),
  getSubjectById: (programId, levelId, subjectId) => api.get(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}`),

  // Class Sessions
  getSessions: (programId, levelId, subjectId, params) => api.get(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}/sessions`, { params: { isActive: true, ...params } }),
  getSessionById: (programId, levelId, subjectId, sessionId) => api.get(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}/sessions/${sessionId}`),
};

