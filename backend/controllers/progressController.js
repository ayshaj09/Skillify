const Course = require('../models/Course');
const Progress = require('../models/Progress');
const { getSignedResourceUrl } = require('./uploadController');

// @desc    List the current student's enrolled courses with completion percentage
// @route   GET /api/progress/my-courses
// @access  Private/Student
const getMyCourses = async (req, res) => {
  try {
    const progressDocs = await Progress.find({ student: req.user._id }).populate('course');

    const myCourses = await Promise.all(
      progressDocs
        .filter((doc) => doc.course) // guard against a dangling ref if a course was deleted
        .map(async (doc) => {
          const totalLessons = doc.course.lessons.length;
          const completedCount = doc.completedLessons.length;
          const completedSet = new Set(doc.completedLessons.map((id) => id.toString()));
          const nextLesson = doc.course.lessons.find((l) => !completedSet.has(l._id.toString()));
          return {
            course: {
              _id: doc.course._id,
              title: doc.course.title,
              description: doc.course.description,
              category: doc.course.category || 'General',
              thumbnailUrl: doc.course.thumbnailKey
                ? await getSignedResourceUrl(doc.course.thumbnailKey)
                : undefined,
            },
            completedCount,
            totalLessons,
            percentage: totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100),
            nextLesson: nextLesson ? { _id: nextLesson._id, title: nextLesson.title } : null,
          };
        })
    );

    return res.status(200).json(myCourses);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch enrolled courses', error: error.message });
  }
};

// @desc    Get the current student's progress for a specific course
// @route   GET /api/progress/:courseId
// @access  Private/Student
const getCourseProgress = async (req, res) => {
  try {
    const progress = await Progress.findOne({
      student: req.user._id,
      course: req.params.courseId,
    });

    if (!progress) {
      return res.status(404).json({ message: 'You are not enrolled in this course' });
    }

    return res.status(200).json({
      completedLessons: progress.completedLessons,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch progress', error: error.message });
  }
};

// @desc    Mark a lesson as completed for the current student
// @route   POST /api/progress/:courseId/complete-lesson
// @access  Private/Student
const completeLesson = async (req, res) => {
  try {
    const { lessonId } = req.body;
    if (!lessonId) {
      return res.status(400).json({ message: 'lessonId is required' });
    }

    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    const lessonExists = course.lessons.some((l) => l._id.toString() === lessonId);
    if (!lessonExists) {
      return res.status(400).json({ message: 'Lesson does not belong to this course' });
    }

    const progress = await Progress.findOneAndUpdate(
      { student: req.user._id, course: req.params.courseId },
      { $addToSet: { completedLessons: lessonId } },
      { new: true }
    );

    if (!progress) {
      return res.status(404).json({ message: 'You are not enrolled in this course' });
    }

    const totalLessons = course.lessons.length;
    const completedCount = progress.completedLessons.length;

    return res.status(200).json({
      completedLessons: progress.completedLessons,
      percentage: totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update progress', error: error.message });
  }
};

module.exports = { getMyCourses, getCourseProgress, completeLesson };
