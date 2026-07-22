const express = require('express');
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse,
  getCourseStudentsProgress,
} = require('../controllers/courseController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getCourses);
router.post('/', adminOnly, createCourse);
router.get('/:id', getCourseById);
router.put('/:id', adminOnly, updateCourse);
router.delete('/:id', adminOnly, deleteCourse);
router.post('/:id/enroll', enrollInCourse);
router.get('/:id/students', adminOnly, getCourseStudentsProgress);

module.exports = router;
