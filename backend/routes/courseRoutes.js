const express = require('express');
const {
  getCourses,
  getPublicCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse,
  getCourseStudentsProgress,
} = require('../controllers/courseController');
const { protect, teacherOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// Public marketing endpoint — must be registered before the `protect` gate below.
router.get('/public', getPublicCourses);

router.use(protect);

router.get('/', getCourses);
router.post('/', teacherOnly, createCourse);
router.get('/:id', getCourseById);
router.put('/:id', teacherOnly, updateCourse);
router.delete('/:id', teacherOnly, deleteCourse);
router.post('/:id/enroll', enrollInCourse);
router.get('/:id/students', teacherOnly, getCourseStudentsProgress);

module.exports = router;
