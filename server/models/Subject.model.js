'use strict';

const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    programId: { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true, index: true },
    levelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Level', required: true, index: true },
    title: { type: String, required: true, trim: true }, // e.g. "Day 1"
    teacher: { type: String, default: 'SENGHEANG', trim: true },
    lastStudied: { type: String, default: '', trim: true }, // e.g. "Oct 21"
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

subjectSchema.index({ levelId: 1, order: 1 });

module.exports = mongoose.model('Subject', subjectSchema);