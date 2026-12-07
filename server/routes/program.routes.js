'use strict';

const { Router } = require('express');
const programController = require('../controllers/program.controller');
const {
  validate,
  mongoIdParam,
  createProgramValidation,
  updateProgramValidation,
  createLevelValidation,
} = require('../validations/program.validation');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const router = Router();

// Authenticated Learner endpoints
router.get('/', protect, programController.getAllPrograms);
router.get('/levels/all', protect, programController.getAllLevelsFlat);
router.get('/subjects/all', protect, programController.getAllSubjectsFlat);
router.get('/sessions/all', protect, programController.getAllSessions);
router.get('/:id', protect, mongoIdParam, validate, programController.getProgramById);
router.get('/:id/levels', protect, mongoIdParam, validate, programController.getProgramLevels);
router.get('/:id/levels/:levelId/subjects', protect, programController.getLevelSubjects);
router.get('/:id/levels/:levelId/subjects/:subjectId', protect, programController.getSubjectById);
router.get('/:id/levels/:levelId/subjects/:subjectId/sessions', protect, programController.getSubjectSessions);
router.get('/:id/levels/:levelId/subjects/:subjectId/sessions/:sessionId', protect, programController.getSessionById);

// Admin-only Program endpoints
router.post(
  '/',
  protect,
  authorize('admin'),
  createProgramValidation,
  validate,
  programController.createProgram
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  updateProgramValidation,
  validate,
  programController.updateProgram
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  mongoIdParam,
  validate,
  programController.deleteProgram
);

// Admin-only Program Level sub-resource endpoints
router.post(
  '/:id/levels',
  protect,
  authorize('admin'),
  mongoIdParam,
  createLevelValidation,
  validate,
  programController.createLevel
);
router.put(
  '/:id/levels/reorder',
  protect,
  authorize('admin'),
  programController.reorderLevels
);
router.put(
  '/:id/levels/:levelId',
  protect,
  authorize('admin'),
  programController.updateLevel
);
router.delete(
  '/:id/levels/:levelId',
  protect,
  authorize('admin'),
  programController.deleteLevel
);

// Admin-only Subject endpoints (under Level)
router.post(
  '/:id/levels/:levelId/subjects',
  protect,
  authorize('admin'),
  programController.createSubject
);
router.put(
  '/:id/levels/:levelId/subjects/reorder',
  protect,
  authorize('admin'),
  programController.reorderSubjects
);
router.put(
  '/:id/levels/:levelId/subjects/:subjectId',
  protect,
  authorize('admin'),
  programController.updateSubject
);
router.delete(
  '/:id/levels/:levelId/subjects/:subjectId',
  protect,
  authorize('admin'),
  programController.deleteSubject
);

// Admin-only ClassSession endpoints (under Subject)
router.post(
  '/:id/levels/:levelId/subjects/:subjectId/sessions',
  protect,
  authorize('admin'),
  programController.createSession
);
router.put(
  '/:id/levels/:levelId/subjects/:subjectId/sessions/reorder',
  protect,
  authorize('admin'),
  programController.reorderSessions
);
router.put(
  '/:id/levels/:levelId/subjects/:subjectId/sessions/:sessionId',
  protect,
  authorize('admin'),
  programController.updateSession
);
router.delete(
  '/:id/levels/:levelId/subjects/:subjectId/sessions/:sessionId',
  protect,
  authorize('admin'),
  programController.deleteSession
);

module.exports = router;

