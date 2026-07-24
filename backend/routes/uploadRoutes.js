const express = require('express');
const multer = require('multer');
const { uploadLessonPdf, uploadCourseThumbnail } = require('../controllers/uploadController');
const { protect, teacherOnly } = require('../middleware/authMiddleware');

const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed'));
    }
    cb(null, true);
  },
});

const IMAGE_MIMETYPES = ['image/jpeg', 'image/png', 'image/webp'];
const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (!IMAGE_MIMETYPES.includes(file.mimetype)) {
      return cb(new Error('Only JPEG, PNG, or WEBP images are allowed'));
    }
    cb(null, true);
  },
});

const withMulterErrors = (middleware) => (req, res, next) => {
  middleware(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message || 'Upload failed' });
    next();
  });
};

const router = express.Router();

router.use(protect, teacherOnly);

router.post('/pdf', withMulterErrors(pdfUpload.single('file')), uploadLessonPdf);
router.post('/thumbnail', withMulterErrors(imageUpload.single('file')), uploadCourseThumbnail);

module.exports = router;
