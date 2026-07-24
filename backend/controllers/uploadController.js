const crypto = require('crypto');
const { PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const s3 = require('../config/s3');

const BUCKET = process.env.AWS_S3_BUCKET_NAME;
const SIGNED_URL_TTL_SECONDS = 60 * 60; // 1 hour

// @desc    Generate a short-lived signed GET URL for a stored lesson resource
const getSignedResourceUrl = (key) =>
  getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), {
    expiresIn: SIGNED_URL_TTL_SECONDS,
  });

// @desc    Upload a lesson PDF resource to the private S3 bucket
// @route   POST /api/uploads/pdf
// @access  Private/Teacher
const uploadLessonPdf = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const safeName = req.file.originalname.replace(/[^\w.\-]/g, '_');
    const key = `lesson-resources/${crypto.randomUUID()}-${safeName}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      })
    );

    const url = await getSignedResourceUrl(key);

    return res.status(201).json({ key, fileName: req.file.originalname, url });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to upload file', error: error.message });
  }
};

// @desc    Upload a course thumbnail image to the private S3 bucket
// @route   POST /api/uploads/thumbnail
// @access  Private/Teacher
const uploadCourseThumbnail = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const safeName = req.file.originalname.replace(/[^\w.\-]/g, '_');
    const key = `course-thumbnails/${crypto.randomUUID()}-${safeName}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      })
    );

    const url = await getSignedResourceUrl(key);

    return res.status(201).json({ key, fileName: req.file.originalname, url });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to upload file', error: error.message });
  }
};

module.exports = { uploadLessonPdf, uploadCourseThumbnail, getSignedResourceUrl };
