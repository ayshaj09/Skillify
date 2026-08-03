const express = require('express');
const { getMyCourses, getCourseProgress, completeLesson, submitQuiz } = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my-courses', getMyCourses);
router.get('/:courseId', getCourseProgress);
router.post('/:courseId/complete-lesson', completeLesson);
router.post('/:courseId/lessons/:lessonId/quiz', submitQuiz);

module.exports = router;
