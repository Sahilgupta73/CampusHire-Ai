import multer from 'multer';

const MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const storage = multer.memoryStorage();

function pdfFileFilter(req, file, cb) {
  if (file.mimetype !== 'application/pdf') {
    const err = new Error('Only PDF files (application/pdf) are allowed.');
    err.statusCode = 400;
    return cb(err, false);
  }
  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter: pdfFileFilter,
  limits: {
    fileSize: MAX_PDF_SIZE_BYTES,
  },
});

export default upload;
