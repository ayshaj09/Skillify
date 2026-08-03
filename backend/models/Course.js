const mongoose = require('mongoose');

//making table for course
const YOUTUBE_URL_REGEX =
  /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/)|youtu\.be\/)[\w-]{11}(\S*)?$/;

const quizQuestionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
  },
  options: {
    type: [{ type: String, trim: true }],
    validate: {
      validator: (arr) =>
        Array.isArray(arr) && arr.length >= 2 && arr.length <= 4 && arr.every((o) => o && o.trim()),
      message: 'Each question needs 2 to 4 non-empty options',
    },
  },
  correctOptionIndex: {
    type: Number,
    required: [true, 'Correct option is required'],
    validate: {
      validator: function isValidOptionIndex(value) {
        return Number.isInteger(value) && value >= 0 && value < this.options.length;
      },
      message: 'correctOptionIndex must reference a valid option',
    },
  },
});

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Lesson title is required'],
    trim: true,
  },
  youtubeUrl: {
    type: String,
    required: [true, 'YouTube URL is required'],
    validate: {
      validator: (value) => YOUTUBE_URL_REGEX.test(value),
      message: (props) => `${props.value} is not a valid YouTube URL`,
    },
  },
  pdfUrl: {
    type: String,
    trim: true,
    default: '',
  },
  // S3 object key for a PDF uploaded via the Skillify uploader. When set, this
  // takes precedence over pdfUrl: the API computes a fresh signed URL per
  // request instead of exposing a permanent link (see getCourseById).
  pdfKey: {
    type: String,
    trim: true,
    default: '',
  },
  duration: {
    type: Number, // duration in minutes
    default: 0,
  },
  // Optional multiple-choice quiz shown to students after watching this
  // lesson. An empty array means the lesson has no quiz.
  quiz: {
    type: [quizQuestionSchema],
    default: [],
  },
});

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    // S3 object key for a course thumbnail image. Unlike lesson resources,
    // thumbnails aren't access-gated — a signed URL is generated for anyone
    // who can see the course in a listing (see getCourses/getCourseById).
    thumbnailKey: {
      type: String,
      trim: true,
      default: '',
    },
    lessons: [lessonSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
