'use strict';

const Program = require('../models/Program.model');
const Level = require('../models/Level.model');
const Subject = require('../models/Subject.model');
const ClassSession = require('../models/ClassSession.model');
const StudyItem = require('../models/StudyItem.model');
const ApiError = require('../utils/ApiError');

async function reorderDocuments(Model, orderedIds = []) {
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return [];
  }
  const ops = orderedIds.map((id, idx) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { order: idx + 1 } },
    },
  }));
  await Model.bulkWrite(ops);
  return orderedIds;
}

class ProgramService {
  async getAllPrograms(query = {}) {
    const filter = {};
    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true' || query.isActive === true;
    }

    const programs = await Program.find(filter).sort({ order: 1, createdAt: 1 });
    
    // Also include count of levels per program
    const programIds = programs.map((p) => p._id);
    const levelCounts = await Level.aggregate([
      { $match: { programId: { $in: programIds } } },
      { $group: { _id: '$programId', count: { $sum: 1 } } },
    ]);

    const countMap = levelCounts.reduce((acc, curr) => {
      acc[curr._id.toString()] = curr.count;
      return acc;
    }, {});

    const enriched = programs.map((p) => ({
      ...p.toObject(),
      levelCount: countMap[p._id.toString()] || 0,
    }));

    return enriched;
  }

  async getProgramById(id) {
    const program = await Program.findById(id);
    if (!program) {
      throw new ApiError(404, 'Program not found.');
    }
    return program;
  }

  async getProgramLevels(programId, query = {}) {
    await this.getProgramById(programId); // Verify existence

    const filter = { programId };
    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true' || query.isActive === true;
    }

    return Level.find(filter).sort({ order: 1, createdAt: 1 });
  }

  async createProgram(data) {
    const existing = await Program.findOne({
      $or: [{ name: data.name }, { slug: data.slug }],
    });
    if (existing) {
      throw new ApiError(409, 'A program with this name or slug already exists.');
    }

    return Program.create(data);
  }

  async updateProgram(id, data) {
    if (data.name || data.slug) {
      const conflict = await Program.findOne({
        _id: { $ne: id },
        $or: [
          ...(data.name ? [{ name: data.name }] : []),
          ...(data.slug ? [{ slug: data.slug }] : []),
        ],
      });
      if (conflict) {
        throw new ApiError(409, 'Another program already uses this name or slug.');
      }
    }

    const updated = await Program.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      throw new ApiError(404, 'Program not found.');
    }
    return updated;
  }

  async deleteProgram(id) {
    const deleted = await Program.findByIdAndDelete(id);
    if (!deleted) {
      throw new ApiError(404, 'Program not found.');
    }
    // Clean up associated levels, subjects, and class sessions
    await Promise.all([
      Level.deleteMany({ programId: id }),
      Subject.deleteMany({ programId: id }),
      ClassSession.deleteMany({ programId: id }),
    ]);
    return deleted;
  }

  // Level operations
  async createLevel(programId, data) {
    await this.getProgramById(programId);
    return Level.create({ ...data, programId });
  }

  async updateLevel(levelId, data) {
    const updated = await Level.findByIdAndUpdate(levelId, data, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      throw new ApiError(404, 'Level not found.');
    }
    return updated;
  }

  async deleteLevel(levelId) {
    const deleted = await Level.findByIdAndDelete(levelId);
    if (!deleted) {
      throw new ApiError(404, 'Level not found.');
    }
    await Promise.all([
      Subject.deleteMany({ levelId }),
      ClassSession.deleteMany({ levelId }),
    ]);
    return deleted;
  }

  async reorderLevels(orderedIds) {
    return reorderDocuments(Level, orderedIds);
  }

  // Subject operations (under Level)
  async getLevelById(levelId) {
    const level = await Level.findById(levelId);
    if (!level) {
      throw new ApiError(404, 'Level not found.');
    }
    return level;
  }

  async getLevelSubjects(levelId, query = {}) {
    await this.getLevelById(levelId);
    const filter = { levelId };
    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true' || query.isActive === true;
    }

    const subjects = await Subject.find(filter).sort({ order: 1, createdAt: 1 });
    const subjectIds = subjects.map((s) => s._id);

    const sessionStats = await ClassSession.aggregate([
      { $match: { subjectId: { $in: subjectIds } } },
      {
        $group: {
          _id: '$subjectId',
          sessionCount: { $sum: 1 },
          wordCount: { $sum: { $size: { $ifNull: ['$vocabularyIds', []] } } },
        },
      },
    ]);

    const statMap = sessionStats.reduce((acc, curr) => {
      acc[curr._id.toString()] = curr;
      return acc;
    }, {});

    return subjects.map((s) => {
      const stats = statMap[s._id.toString()] || { sessionCount: 0, wordCount: 0 };
      return {
        ...s.toObject(),
        sessionCount: stats.sessionCount,
        wordCount: stats.wordCount,
      };
    });
  }

  async getSubjectById(subjectId) {
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      throw new ApiError(404, 'Subject not found.');
    }
    return subject;
  }

  async createSubject(programId, levelId, data) {
    await this.getLevelById(levelId);
    return Subject.create({ ...data, programId, levelId });
  }

  async updateSubject(subjectId, data) {
    const updated = await Subject.findByIdAndUpdate(subjectId, data, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      throw new ApiError(404, 'Subject not found.');
    }
    return updated;
  }

  async deleteSubject(subjectId) {
    const deleted = await Subject.findByIdAndDelete(subjectId);
    if (!deleted) {
      throw new ApiError(404, 'Subject not found.');
    }
    await ClassSession.deleteMany({ subjectId });
    return deleted;
  }

  async reorderSubjects(orderedIds) {
    return reorderDocuments(Subject, orderedIds);
  }

  // ClassSession operations (under Subject)
  async getSubjectSessions(subjectId, query = {}) {
    await this.getSubjectById(subjectId);
    const filter = { subjectId };
    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true' || query.isActive === true;
    }

    const sessions = await ClassSession.find(filter).sort({ order: 1, createdAt: 1 });
    return sessions.map((s) => ({
      ...s.toObject(),
      wordCount: (s.vocabularyIds || []).length,
      measureWordCount: (s.measureWords || []).length,
      antonymCount: (s.antonyms || []).length,
    }));
  }

  async getSessionById(sessionId) {
    const session = await ClassSession.findById(sessionId).populate('vocabularyIds');
    if (!session) {
      throw new ApiError(404, 'Class session not found.');
    }
    const studyItems = await StudyItem.find({ sessionId, isActive: true }).sort({ order: 1, createdAt: 1 });
    return {
      ...session.toObject(),
      studyItems,
    };
  }

  async createSession(programId, levelId, subjectId, data) {
    await this.getSubjectById(subjectId);
    return ClassSession.create({ ...data, programId, levelId, subjectId });
  }

  async updateSession(sessionId, data) {
    const updated = await ClassSession.findByIdAndUpdate(sessionId, data, {
      new: true,
      runValidators: true,
    }).populate('vocabularyIds');
    if (!updated) {
      throw new ApiError(404, 'Class session not found.');
    }
    return updated;
  }

  async deleteSession(sessionId) {
    const deleted = await ClassSession.findByIdAndDelete(sessionId);
    if (!deleted) {
      throw new ApiError(404, 'Class session not found.');
    }
    return deleted;
  }

  async reorderSessions(orderedIds) {
    return reorderDocuments(ClassSession, orderedIds);
  }

  async getAllLevelsFlat(query = {}) {
    const filter = {};
    if (query.programId) filter.programId = query.programId;
    return Level.find(filter)
      .populate('programId', 'name')
      .sort({ order: 1, createdAt: 1 });
  }

  async getAllSubjectsFlat() {
    return Subject.find({})
      .populate('levelId', 'name code')
      .populate('programId', 'name')
      .sort({ order: 1, createdAt: 1 });
  }

  async getAllSessions(query = {}) {
    const filter = {};
    if (query.subjectId) {
      filter.subjectId = query.subjectId;
    }
    const sessions = await ClassSession.find(filter)
      .populate('subjectId', 'title teacher')
      .populate('levelId', 'name code')
      .populate('programId', 'name')
      .sort({ order: 1, createdAt: -1 });

    return sessions.map((s) => ({
      ...s.toObject(),
      wordCount: (s.vocabularyIds || []).length,
      measureWordCount: (s.measureWords || []).length,
      antonymCount: (s.antonyms || []).length,
    }));
  }
}

module.exports = new ProgramService();

