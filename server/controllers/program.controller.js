'use strict';

const programService = require('../services/program.service');
const ApiResponse = require('../utils/ApiResponse');

class ProgramController {
  async getAllPrograms(req, res, next) {
    try {
      const programs = await programService.getAllPrograms(req.query);
      res.status(200).json(new ApiResponse(200, 'Programs fetched successfully', programs));
    } catch (err) {
      next(err);
    }
  }

  async getProgramById(req, res, next) {
    try {
      const program = await programService.getProgramById(req.params.id);
      res.status(200).json(new ApiResponse(200, 'Program fetched successfully', program));
    } catch (err) {
      next(err);
    }
  }

  async getProgramLevels(req, res, next) {
    try {
      const levels = await programService.getProgramLevels(req.params.id, req.query);
      res.status(200).json(new ApiResponse(200, 'Program levels fetched successfully', levels));
    } catch (err) {
      next(err);
    }
  }

  async createProgram(req, res, next) {
    try {
      const program = await programService.createProgram(req.body);
      res.status(201).json(new ApiResponse(201, 'Program created successfully', program));
    } catch (err) {
      next(err);
    }
  }

  async updateProgram(req, res, next) {
    try {
      const program = await programService.updateProgram(req.params.id, req.body);
      res.status(200).json(new ApiResponse(200, 'Program updated successfully', program));
    } catch (err) {
      next(err);
    }
  }

  async deleteProgram(req, res, next) {
    try {
      const deleted = await programService.deleteProgram(req.params.id);
      res.status(200).json(new ApiResponse(200, 'Program deleted successfully', deleted));
    } catch (err) {
      next(err);
    }
  }

  // Level management endpoints
  async createLevel(req, res, next) {
    try {
      const level = await programService.createLevel(req.params.id, req.body);
      res.status(201).json(new ApiResponse(201, 'Program level created successfully', level));
    } catch (err) {
      next(err);
    }
  }

  async updateLevel(req, res, next) {
    try {
      const level = await programService.updateLevel(req.params.levelId, req.body);
      res.status(200).json(new ApiResponse(200, 'Program level updated successfully', level));
    } catch (err) {
      next(err);
    }
  }

  async deleteLevel(req, res, next) {
    try {
      const deleted = await programService.deleteLevel(req.params.levelId);
      res.status(200).json(new ApiResponse(200, 'Program level deleted successfully', deleted));
    } catch (err) {
      next(err);
    }
  }

  async reorderLevels(req, res, next) {
    try {
      const orderedIds = await programService.reorderLevels(req.body.orderedIds);
      res.status(200).json(new ApiResponse(200, 'Levels reordered successfully', orderedIds));
    } catch (err) {
      next(err);
    }
  }

  // Subject management endpoints
  async getLevelSubjects(req, res, next) {
    try {
      const subjects = await programService.getLevelSubjects(req.params.levelId, req.query);
      res.status(200).json(new ApiResponse(200, 'Subjects fetched successfully', subjects));
    } catch (err) {
      next(err);
    }
  }

  async getSubjectById(req, res, next) {
    try {
      const subject = await programService.getSubjectById(req.params.subjectId);
      res.status(200).json(new ApiResponse(200, 'Subject fetched successfully', subject));
    } catch (err) {
      next(err);
    }
  }

  async createSubject(req, res, next) {
    try {
      const subject = await programService.createSubject(req.params.id, req.params.levelId, req.body);
      res.status(201).json(new ApiResponse(201, 'Subject created successfully', subject));
    } catch (err) {
      next(err);
    }
  }

  async updateSubject(req, res, next) {
    try {
      const subject = await programService.updateSubject(req.params.subjectId, req.body);
      res.status(200).json(new ApiResponse(200, 'Subject updated successfully', subject));
    } catch (err) {
      next(err);
    }
  }

  async deleteSubject(req, res, next) {
    try {
      const deleted = await programService.deleteSubject(req.params.subjectId);
      res.status(200).json(new ApiResponse(200, 'Subject deleted successfully', deleted));
    } catch (err) {
      next(err);
    }
  }

  async reorderSubjects(req, res, next) {
    try {
      const orderedIds = await programService.reorderSubjects(req.body.orderedIds);
      res.status(200).json(new ApiResponse(200, 'Subjects reordered successfully', orderedIds));
    } catch (err) {
      next(err);
    }
  }

  // ClassSession management endpoints
  async getSubjectSessions(req, res, next) {
    try {
      const sessions = await programService.getSubjectSessions(req.params.subjectId, req.query);
      res.status(200).json(new ApiResponse(200, 'Class sessions fetched successfully', sessions));
    } catch (err) {
      next(err);
    }
  }

  async getSessionById(req, res, next) {
    try {
      const session = await programService.getSessionById(req.params.sessionId);
      res.status(200).json(new ApiResponse(200, 'Class session fetched successfully', session));
    } catch (err) {
      next(err);
    }
  }

  async createSession(req, res, next) {
    try {
      const session = await programService.createSession(
        req.params.id,
        req.params.levelId,
        req.params.subjectId,
        req.body
      );
      res.status(201).json(new ApiResponse(201, 'Class session created successfully', session));
    } catch (err) {
      next(err);
    }
  }

  async updateSession(req, res, next) {
    try {
      const session = await programService.updateSession(req.params.sessionId, req.body);
      res.status(200).json(new ApiResponse(200, 'Class session updated successfully', session));
    } catch (err) {
      next(err);
    }
  }

  async deleteSession(req, res, next) {
    try {
      const deleted = await programService.deleteSession(req.params.sessionId);
      res.status(200).json(new ApiResponse(200, 'Class session deleted successfully', deleted));
    } catch (err) {
      next(err);
    }
  }

  async reorderSessions(req, res, next) {
    try {
      const orderedIds = await programService.reorderSessions(req.body.orderedIds);
      res.status(200).json(new ApiResponse(200, 'Class sessions reordered successfully', orderedIds));
    } catch (err) {
      next(err);
    }
  }

  async getAllLevelsFlat(req, res, next) {
    try {
      const levels = await programService.getAllLevelsFlat(req.query);
      res.status(200).json(new ApiResponse(200, 'All levels fetched successfully', levels));
    } catch (err) {
      next(err);
    }
  }

  async getAllSubjectsFlat(req, res, next) {
    try {
      const subjects = await programService.getAllSubjectsFlat();
      res.status(200).json(new ApiResponse(200, 'All subjects fetched successfully', subjects));
    } catch (err) {
      next(err);
    }
  }

  async getAllSessions(req, res, next) {
    try {
      const sessions = await programService.getAllSessions(req.query);
      res.status(200).json(new ApiResponse(200, 'All class sessions fetched successfully', sessions));
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ProgramController();

