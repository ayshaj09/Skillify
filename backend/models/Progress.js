const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    completedLessons: [
      {
        type: mongoose.Schema.Types.ObjectId, // corresponds to Course.lessons[]._id
      },
    ],
    // One entry per lesson with a quiz; resubmitting a quiz replaces the
    // existing entry for that lesson rather than keeping attempt history.
    quizResults: [
      {
        _id: false,
        lesson: { type: mongoose.Schema.Types.ObjectId, required: true },
        score: { type: Number, required: true }, // percentage 0-100
        correctCount: { type: Number, required: true },
        totalQuestions: { type: Number, required: true },
        submittedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// A student should only have one progress document per course
progressSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
