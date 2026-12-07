import api from './api';

export const programService = {
  getAll: (params) => api.get('/programs', { params }),
  getById: (id) => api.get(`/programs/${id}`),
  create: (data) => api.post('/programs', data),
  update: (id, data) => api.put(`/programs/${id}`, data),
  delete: (id) => api.delete(`/programs/${id}`),

  // Program Levels
  getAllLevels: (params) => api.get('/programs/levels/all', { params }),
  getLevels: (programId, params) => api.get(`/programs/${programId}/levels`, { params }),
  createLevel: (programId, data) => api.post(`/programs/${programId}/levels`, data),
  updateLevel: (programId, levelId, data) => api.put(`/programs/${programId}/levels/${levelId}`, data),
  deleteLevel: (programId, levelId) => api.delete(`/programs/${programId}/levels/${levelId}`),
  reorderLevels: (programId, orderedIds) => api.put(`/programs/${programId}/levels/reorder`, { orderedIds }),

  // Subjects (under Level)
  getSubjects: (programId, levelId, params) => api.get(`/programs/${programId}/levels/${levelId}/subjects`, { params }),
  createSubject: (programId, levelId, data) => api.post(`/programs/${programId}/levels/${levelId}/subjects`, data),
  updateSubject: (programId, levelId, subjectId, data) => api.put(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}`, data),
  deleteSubject: (programId, levelId, subjectId) => api.delete(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}`),
  reorderSubjects: (programId, levelId, orderedIds) => api.put(`/programs/${programId}/levels/${levelId}/subjects/reorder`, { orderedIds }),

  // Class Sessions (under Subject)
  getAllSubjects: () => api.get('/programs/subjects/all'),
  getAllSessions: (params) => api.get('/programs/sessions/all', { params }),
  getSessions: (programId, levelId, subjectId, params) => api.get(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}/sessions`, { params }),
  getSessionById: (programId, levelId, subjectId, sessionId) => api.get(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}/sessions/${sessionId}`),
  createSession: (programId, levelId, subjectId, data) => api.post(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}/sessions`, data),
  updateSession: (programId, levelId, subjectId, sessionId, data) => api.put(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}/sessions/${sessionId}`, data),
  deleteSession: (programId, levelId, subjectId, sessionId) => api.delete(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}/sessions/${sessionId}`),
  reorderSessions: (programId, levelId, subjectId, orderedIds) => api.put(`/programs/${programId}/levels/${levelId}/subjects/${subjectId}/sessions/reorder`, { orderedIds }),
};

