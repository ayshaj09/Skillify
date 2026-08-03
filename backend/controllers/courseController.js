const Course = require('../models/Course');
const User = require('../models/User');
const Progress = require('../models/Progress');
const { getSignedResourceUrl } = require('./uploadController');

// @desc    List courses. Students see the full public catalog with an
//          `isEnrolled` flag; teachers only see courses they authored, since
//          the dashboard is where they manage their own content.
// @route   GET /api/courses
// @access  Private
const getCourses = async (req, res) => {
  try {
    const filter = req.user.role === 'teacher' ? { instructor: req.user._id } : {};
    const courses = await Course.find(filter)
      .populate('instructor', 'name')
      .select('title description category thumbnailKey instructor lessons createdAt')
      .lean();

    const enrolledIds = new Set((req.user.enrolledCourses || []).map((id) => id.toString()));

    // For students, also fetch their completion progress so enrolled course
    // cards can show "Completed" instead of "Continue" once they're done.
    let completedIdsByCourse = new Map();
    if (req.user.role === 'student') {
      const progressDocs = await Progress.find({ student: req.user._id }).select('course completedLessons');
      completedIdsByCourse = new Map(
        progressDocs.map((p) => [p.course.toString(), new Set(p.completedLessons.map((id) => id.toString()))])
      );
    }

    const result = await Promise.all(
      courses.map(async (course) => {
        const isEnrolled =
          req.user.role === 'student' ? enrolledIds.has(course._id.toString()) : undefined;

        let percentage;
        if (isEnrolled) {
          const completedIds = completedIdsByCourse.get(course._id.toString()) || new Set();
          // Ignore completed-lesson ids that no longer match a real lesson —
          // e.g. left over from a course edit that regenerated lesson ids.
          const completedCount = course.lessons.filter((l) => completedIds.has(l._id.toString())).length;
          percentage =
            course.lessons.length === 0 ? 0 : Math.round((completedCount / course.lessons.length) * 100);
        }

        return {
          _id: course._id,
          title: course.title,
          description: course.description,
          category: course.category || 'General',
          thumbnailUrl: course.thumbnailKey ? await getSignedResourceUrl(course.thumbnailKey) : undefined,
          instructor: course.instructor,
          lessonCount: course.lessons.length,
          totalDuration: course.lessons.reduce((sum, l) => sum + (l.duration || 0), 0),
          createdAt: course.createdAt,
          isEnrolled,
          percentage,
        };
      })
    );

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch courses', error: error.message });
  }
};

// @desc    List courses for the public marketing page (no lesson content,
//          just enough to advertise the catalog to logged-out visitors).
// @route   GET /api/courses/public
// @access  Public
const getPublicCourses = async (req, res) => {
  try {
    const [courses, enrollmentCounts, distinctStudents] = await Promise.all([
      Course.find()
        .populate('instructor', 'name')
        .select('title description category thumbnailKey instructor lessons createdAt')
        .lean(),
      Progress.aggregate([{ $group: { _id: '$course', count: { $sum: 1 } } }]),
      Progress.distinct('student'),
    ]);

    const countMap = new Map(enrollmentCounts.map((e) => [e._id.toString(), e.count]));

    const result = await Promise.all(
      courses.map(async (course) => ({
        _id: course._id,
        title: course.title,
        description: course.description,
        category: course.category || 'General',
        thumbnailUrl: course.thumbnailKey ? await getSignedResourceUrl(course.thumbnailKey) : undefined,
        instructor: course.instructor,
        lessonCount: course.lessons.length,
        totalDuration: course.lessons.reduce((sum, l) => sum + (l.duration || 0), 0),
        createdAt: course.createdAt,
        enrollmentCount: countMap.get(course._id.toString()) || 0,
      }))
    );

    return res.status(200).json({ courses: result, totalStudents: distinctStudents.length });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch courses', error: error.message });
  }
};

// @desc    Get a single course. Teachers and enrolled students get full lesson
//          content (youtubeUrl/pdfUrl); everyone else gets the curriculum with
//          only the first lesson unlocked as a free preview (Udemy-style).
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
    const hasFullAccess = req.user.role === 'teacher' || isEnrolled;
    const isOwner = req.user.role === 'teacher' && course.instructor._id.toString() === req.user._id.toString();

    const lessons = await Promise.all(
      course.lessons.map(async (lesson, index) => {
        const isPreview = index === 0;
        const unlocked = hasFullAccess || isPreview;

        let pdfUrl = hasFullAccess ? lesson.pdfUrl : undefined;
        if (hasFullAccess && lesson.pdfKey) {
          pdfUrl = await getSignedResourceUrl(lesson.pdfKey);
        }
        return {
          _id: lesson._id,
          title: lesson.title,
          duration: lesson.duration,
          isPreview,
          youtubeUrl: unlocked ? lesson.youtubeUrl : undefined,
          pdfUrl,
          // Only needed so the owning teacher's edit form can tell "no PDF"
          // apart from "PDF already uploaded, don't touch it".
          pdfKey: hasFullAccess ? lesson.pdfKey : undefined,
          // Correct answers are only sent to the owning teacher's edit form —
          // students (and non-owner teachers) must never see the answer key.
          quiz: unlocked
            ? lesson.quiz.map((q) => ({
                _id: q._id,
                question: q.question,
                options: q.options,
                ...(isOwner ? { correctOptionIndex: q.correctOptionIndex } : {}),
              }))
            : undefined,
        };
      })
    );

    const thumbnailUrl = course.thumbnailKey ? await getSignedResourceUrl(course.thumbnailKey) : undefined;

    return res.status(200).json({
      _id: course._id,
      title: course.title,
      description: course.description,
      category: course.category || 'General',
      thumbnailUrl,
      thumbnailKey: isOwner ? course.thumbnailKey : undefined,
      instructor: course.instructor,
      isOwner,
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
// @access  Private/Teacher
const createCourse = async (req, res) => {
  try {
    const { title, description, category, thumbnailKey, lessons } = req.body;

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
      thumbnailKey: thumbnailKey || undefined,
      instructor: req.user._id,
      lessons,
    });

    const thumbnailUrl = course.thumbnailKey ? await getSignedResourceUrl(course.thumbnailKey) : undefined;

    return res.status(201).json({ ...course.toObject(), thumbnailUrl });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: 'Failed to create course', error: error.message });
  }
};

// @desc    Update a course's details/lessons. Only the teacher who created it may edit it.
// @route   PUT /api/courses/:id
// @access  Private/Teacher (owner only)
const updateCourse = async (req, res) => {
  try {
    const { title, description, category, thumbnailKey, lessons } = req.body;

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit courses you created' });
    }

    if (title !== undefined) course.title = title;
    if (description !== undefined) course.description = description;
    if (category !== undefined) course.category = category;
    if (thumbnailKey !== undefined) course.thumbnailKey = thumbnailKey;
    if (lessons !== undefined) course.lessons = lessons;

    const updated = await course.save();
    const thumbnailUrl = updated.thumbnailKey ? await getSignedResourceUrl(updated.thumbnailKey) : undefined;

    return res.status(200).json({ ...updated.toObject(), thumbnailUrl });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: 'Failed to update course', error: error.message });
  }
};

// @desc    Delete a course, and clean up dependent data (enrollments + progress).
//          Only the teacher who created it may delete it.
// @route   DELETE /api/courses/:id
// @access  Private/Teacher (owner only)
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete courses you created' });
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

// @desc    List enrolled students and their completion percentage for a course.
//          Only the teacher who created it may view its students' progress.
// @route   GET /api/courses/:id/students
// @access  Private/Teacher (owner only)
const getCourseStudentsProgress = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only view progress for courses you created' });
    }

    const totalLessons = course.lessons.length;
    const validLessonIds = new Set(course.lessons.map((l) => l._id.toString()));

    const progressDocs = await Progress.find({ course: course._id }).populate(
      'student',
      'name email'
    );

    const students = progressDocs.map((doc) => {
      // Ignore completed-lesson ids that no longer match a real lesson —
      // e.g. left over from a course edit that regenerated lesson ids.
      const completedCount = doc.completedLessons.filter((id) => validLessonIds.has(id.toString())).length;
      return {
        student: doc.student,
        completedCount,
        totalLessons,
        percentage: totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100),
      };
    });

    return res.status(200).json({ course: { _id: course._id, title: course.title }, students });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch course progress', error: error.message });
  }
};

module.exports = {
  getCourses,
  getPublicCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse,
  getCourseStudentsProgress,
};
