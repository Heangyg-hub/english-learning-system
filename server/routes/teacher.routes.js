'use strict';

const { Router } = require('express');
const Teacher = require('../models/Teacher.model');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const router = Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    const teachers = await Teacher.find(filter).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, 'Teachers fetched successfully', teachers));
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const teacher = await Teacher.create(req.body);
    res.status(201).json(new ApiResponse(201, 'Teacher created successfully', teacher));
  } catch (err) {
    next(err);
  }
});

router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const updated = await Teacher.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) throw new ApiError(404, 'Teacher not found');
    res.status(200).json(new ApiResponse(200, 'Teacher updated successfully', updated));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const deleted = await Teacher.findByIdAndDelete(req.params.id);
    if (!deleted) throw new ApiError(404, 'Teacher not found');
    res.status(200).json(new ApiResponse(200, 'Teacher deleted successfully', deleted));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
