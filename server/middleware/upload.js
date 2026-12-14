const multer = require('multer');
const path = require('path');

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx', '.png', '.jpg', '.jpeg', '.webp']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'application/octet-stream',
]);

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(ext)) {
    const err = new Error(
      'Unsupported file format. Allowed formats: PDF, DOCX, PNG, JPG, JPEG, WEBP.'
    );
    err.statusCode = 400;
    err.code = 'UNSUPPORTED_FILE_TYPE';
    return cb(err);
  }

  if (mime && !ALLOWED_MIME_TYPES.has(mime)) {
    const err = new Error('Invalid MIME type for uploaded document or image.');
    err.statusCode = 400;
    err.code = 'INVALID_MIME_TYPE';
    return cb(err);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

module.exports = {
  upload,
  MAX_FILE_SIZE_BYTES,
};
