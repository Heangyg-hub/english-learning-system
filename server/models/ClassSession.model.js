'use strict';

const mongoose = require('mongoose');

const measureWordSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    meaning: { type: String, default: '', trim: true },
    example: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const antonymPairSchema = new mongoose.Schema(
  {
    word: { type: String, required: true, trim: true },
    antonym: { type: String, required: true, trim: true },
    meaning: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const classSessionSchema = new mongoose.Schema(
  {
    programId: { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true, index: true },
    levelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Level', required: true, index: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    dateLabel: { type: String, required: true, trim: true }, // e.g. "Sat, Jul 4, 2026 · 7:00 PM – 8:30 PM"
    title: { type: String, default: '', trim: true },
    teacher: { type: String, default: 'SENGHEANG', trim: true },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    vocabularyIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vocabulary' }],
    measureWords: [measureWordSchema],
    antonyms: [antonymPairSchema],
  },
  { timestamps: true, versionKey: false }
);

classSessionSchema.index({ subjectId: 1, order: 1 });

module.exports = mongoose.model('ClassSession', classSessionSchema);
