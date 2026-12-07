'use strict';

const { Router } = require('express');
const StudyItem = require('../models/StudyItem.model');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const router = Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.sessionId) filter.sessionId = req.query.sessionId;
    if (req.query.subjectId) filter.subjectId = req.query.subjectId;
    if (req.query.levelId) filter.levelId = req.query.levelId;
    if (req.query.search) {
      const q = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: q }, { khmerMeaning: q }, { explanation: q }, { example: q }];
    }

    const items = await StudyItem.find(filter)
      .populate('levelId', 'name code')
      .populate('subjectId', 'title')
      .populate('sessionId', 'dateLabel')
      .sort({ order: 1, createdAt: -1 });

    res.status(200).json(new ApiResponse(200, 'Study items fetched successfully', items));
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const item = await StudyItem.create(req.body);
    res.status(201).json(new ApiResponse(201, 'Study item created successfully', item));
  } catch (err) {
    next(err);
  }
});

router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const updated = await StudyItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) throw new ApiError(404, 'Study item not found');
    res.status(200).json(new ApiResponse(200, 'Study item updated successfully', updated));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const deleted = await StudyItem.findByIdAndDelete(req.params.id);
    if (!deleted) throw new ApiError(404, 'Study item not found');
    res.status(200).json(new ApiResponse(200, 'Study item deleted successfully', deleted));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
