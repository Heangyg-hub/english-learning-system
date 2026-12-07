'use strict';

const mongoose = require('mongoose');

const studyItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['grammar', 'sentence', 'measure_word'],
      index: true,
    },
    title: { type: String, required: true, trim: true },
    khmerMeaning: { type: String, default: '', trim: true },
    explanation: { type: String, default: '', trim: true },
    example: { type: String, default: '', trim: true },
    exampleKhmer: { type: String, default: '', trim: true },
    levelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Level', default: null },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', default: null },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ClassSession', default: null, index: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

studyItemSchema.index({ type: 1, order: 1 });

module.exports = mongoose.model('StudyItem', studyItemSchema);
