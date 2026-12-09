const mongoose = require('mongoose');

const savedPdfSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    birthDate: {
      type: String,
      default: ''
    },
    birthTime: {
      type: String,
      default: ''
    },
    birthPlace: {
      type: String,
      default: ''
    },
    fileName: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      default: 0
    },
    yogaLanguage: {
      type: String,
      enum: ['en', 'mr'],
      default: 'mr'
    },
    driveFileId: {
      type: String,
      required: true
    },
    driveWebViewLink: {
      type: String,
      default: ''
    },
    driveDownloadLink: {
      type: String,
      default: ''
    },
    createdBy: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('SavedPdf', savedPdfSchema);
