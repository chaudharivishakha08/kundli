const express = require('express');
const multer = require('multer');
const { authorization } = require('../middleware/auth');
const { uploadSavedPdf, listSavedPdfs, downloadSavedPdf } = require('../controllers/pdf');

const pdfRouter = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 250 * 1024 * 1024,
    fieldSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === 'application/pdf' ||
      (file.originalname && file.originalname.toLowerCase().endsWith('.pdf'))
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed.'));
    }
  }
});

const handlePdfUploadMiddleware = (req, res, next) => {
  upload.single('pdfFile')(req, res, (err) => {
    if (err) {
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({
        success: false,
        error: err.message || 'Invalid PDF upload.'
      });
    }
    return next();
  });
};

pdfRouter.get('/pdfs', authorization, listSavedPdfs);
pdfRouter.post('/pdfs/upload', authorization, handlePdfUploadMiddleware, uploadSavedPdf);
pdfRouter.get('/pdfs/:id/download', authorization, downloadSavedPdf);

module.exports = pdfRouter;
