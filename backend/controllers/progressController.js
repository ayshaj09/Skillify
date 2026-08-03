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
          const validLessonIds = new Set(doc.course.lessons.map((l) => l._id.toString()));
          // Ignore completed-lesson ids that no longer match a real lesson —
          // e.g. left over from a course edit that regenerated lesson ids.
          const completedSet = new Set(
            doc.completedLessons.map((id) => id.toString()).filter((id) => validLessonIds.has(id))
          );
          const completedCount = completedSet.size;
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

    const course = await Course.findById(req.params.courseId).select('lessons');
    const validLessonIds = new Set((course?.lessons || []).map((l) => l._id.toString()));
    const completedLessons = progress.completedLessons.filter((id) => validLessonIds.has(id.toString()));

    return res.status(200).json({ completedLessons, quizResults: progress.quizResults });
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
    const validLessonIds = new Set(course.lessons.map((l) => l._id.toString()));
    const completedLessons = progress.completedLessons.filter((id) => validLessonIds.has(id.toString()));
    const completedCount = completedLessons.length;

    return res.status(200).json({
      completedLessons,
      percentage: totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update progress', error: error.message });
  }
};

// @desc    Submit quiz answers for a lesson and record the (latest) score
// @route   POST /api/progress/:courseId/lessons/:lessonId/quiz
// @access  Private/Student
const submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body; // array of selected option indexes, same order as lesson.quiz
    const { courseId, lessonId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const lesson = course.lessons.id(lessonId);
    if (!lesson || lesson.quiz.length === 0) {
      return res.status(400).json({ message: 'This lesson has no quiz' });
    }
    if (!Array.isArray(answers) || answers.length !== lesson.quiz.length) {
      return res.status(400).json({ message: 'Answers must match the number of quiz questions' });
    }

    const progress = await Progress.findOne({ student: req.user._id, course: courseId });
    if (!progress) {
      return res.status(404).json({ message: 'You are not enrolled in this course' });
    }

    let correctCount = 0;
    const results = lesson.quiz.map((q, i) => {
      const isCorrect = answers[i] === q.correctOptionIndex;
      if (isCorrect) correctCount += 1;
      return { correctOptionIndex: q.correctOptionIndex, selected: answers[i], isCorrect };
    });
    const score = Math.round((correctCount / lesson.quiz.length) * 100);
    const entry = {
      lesson: lesson._id,
      score,
      correctCount,
      totalQuestions: lesson.quiz.length,
      submittedAt: new Date(),
    };

    const idx = progress.quizResults.findIndex((r) => r.lesson.toString() === lessonId);
    if (idx === -1) {
      progress.quizResults.push(entry);
    } else {
      progress.quizResults[idx] = entry;
    }
    await progress.save();

    return res.status(200).json({ score, correctCount, totalQuestions: lesson.quiz.length, results });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to submit quiz', error: error.message });
  }
};

module.exports = { getMyCourses, getCourseProgress, completeLesson, submitQuiz };
