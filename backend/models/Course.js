const mongoose = require('mongoose');

//making table for course
const YOUTUBE_URL_REGEX =
  /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/)|youtu\.be\/)[\w-]{11}(\S*)?$/;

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
