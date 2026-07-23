const Course = require('../models/Course');
const User = require('../models/User');
const Progress = require('../models/Progress');

// @desc    List all courses. Students get an `isEnrolled` flag on each course;
//          lesson content (youtubeUrl/pdfUrl) is hidden in this list view either way.
// @route   GET /api/courses
// @access  Private
const getCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('instructor', 'name')
      .select('title description category instructor lessons createdAt')
      .lean();

    const enrolledIds = new Set((req.user.enrolledCourses || []).map((id) => id.toString()));

    const result = courses.map((course) => ({
      _id: course._id,
      title: course.title,
      description: course.description,
      category: course.category || 'General',
      instructor: course.instructor,
      lessonCount: course.lessons.length,
      totalDuration: course.lessons.reduce((sum, l) => sum + (l.duration || 0), 0),
      createdAt: course.createdAt,
      isEnrolled: req.user.role === 'student' ? enrolledIds.has(course._id.toString()) : undefined,
    }));

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch courses', error: error.message });
  }
};

// @desc    Get a single course. Admins and enrolled students get full lesson
//          content (youtubeUrl/pdfUrl); everyone else gets a locked preview.
// @route   GET /api/courses/:id
// @access  Private
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('instructor', 'name');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const isEnrolled = (req.user.enrolledCourses || []).some(
      (id) => id.toString() === course._id.toString()
    );
    const hasFullAccess = req.user.role === 'admin' || isEnrolled;

    const lessons = course.lessons.map((lesson) => ({
      _id: lesson._id,
      title: lesson.title,
      duration: lesson.duration,
      youtubeUrl: hasFullAccess ? lesson.youtubeUrl : undefined,
      pdfUrl: hasFullAccess ? lesson.pdfUrl : undefined,
    }));

    return res.status(200).json({
      _id: course._id,
      title: course.title,
      description: course.description,
      category: course.category || 'General',
      instructor: course.instructor,
      isEnrolled,
      hasFullAccess,
      lessons,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch course', error: error.message });
  }
};

// @desc    Create a course with its lessons
// @route   POST /api/courses
// @access  Private/Admin
const createCourse = async (req, res) => {
  try {
    const { title, description, category, lessons } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }
    if (!Array.isArray(lessons) || lessons.length === 0) {
      return res.status(400).json({ message: 'At least one lesson is required' });
    }
    for (const lesson of lessons) {
      if (!lesson.title || !lesson.youtubeUrl) {
        return res.status(400).json({ message: 'Each lesson needs a title and a YouTube URL' });
      }
    }

    const course = await Course.create({
      title,
      description,
      category: category || undefined,
      instructor: req.user._id,
      lessons,
    });

    return res.status(201).json(course);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: 'Failed to create course', error: error.message });
  }
};

// @desc    Update a course's details/lessons
// @route   PUT /api/courses/:id
// @access  Private/Admin
const updateCourse = async (req, res) => {
  try {
    const { title, description, category, lessons } = req.body;

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (title !== undefined) course.title = title;
    if (description !== undefined) course.description = description;
    if (category !== undefined) course.category = category;
    if (lessons !== undefined) course.lessons = lessons;

    const updated = await course.save();
    return res.status(200).json(updated);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: 'Failed to update course', error: error.message });
  }
};

// @desc    Delete a course, and clean up dependent data (enrollments + progress)
// @route   DELETE /api/courses/:id
// @access  Private/Admin
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    await Promise.all([
      course.deleteOne(),
      Progress.deleteMany({ course: course._id }),
      User.updateMany({ enrolledCourses: course._id }, { $pull: { enrolledCourses: course._id } }),
    ]);

    return res.status(200).json({ message: 'Course deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete course', error: error.message });
  }
};

// @desc    Enroll the current student in a course
// @route   POST /api/courses/:id/enroll
// @access  Private/Student
const enrollInCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const alreadyEnrolled = req.user.enrolledCourses.some(
      (id) => id.toString() === course._id.toString()
    );

    if (!alreadyEnrolled) {
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { enrolledCourses: course._id } });
    }

    await Progress.findOneAndUpdate(
      { student: req.user._id, course: course._id },
      { $setOnInsert: { completedLessons: [] } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({ message: 'Enrolled successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to enroll in course', error: error.message });
  }
};

// @desc    List enrolled students and their completion percentage for a course
// @route   GET /api/courses/:id/students
// @access  Private/Admin
const getCourseStudentsProgress = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const totalLessons = course.lessons.length;

    const progressDocs = await Progress.find({ course: course._id }).populate(
      'student',
      'name email'
    );

    const students = progressDocs.map((doc) => ({
      student: doc.student,
      completedCount: doc.completedLessons.length,
      totalLessons,
      percentage: totalLessons === 0 ? 0 : Math.round((doc.completedLessons.length / totalLessons) * 100),
    }));

    return res.status(200).json({ course: { _id: course._id, title: course.title }, students });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch course progress', error: error.message });
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse,
  getCourseStudentsProgress,
};
