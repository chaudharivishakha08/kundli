const SavedPdf = require('../models/SavedPdf');
const {
  isGoogleDriveConfigured,
  uploadPdfToGoogleDrive,
  downloadPdfFromGoogleDrive,
  listActiveGoogleDriveFileIds,
  isGoogleDriveFileActive
} = require('../utils/googleDrive');

function sanitizeFileName(rawName) {
  const cleaned = String(rawName || 'kundli_report.pdf')
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '_');
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

exports.uploadSavedPdf = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        error: 'No PDF file provided.'
      });
    }

    if (!isGoogleDriveConfigured()) {
      return res.status(503).json({
        success: false,
        error: 'Google Drive credentials are not configured in .env.'
      });
    }

    const {
      name = 'Kundli Report',
      birthDate = '',
      birthTime = '',
      birthPlace = '',
      fileName = '',
      yogaLanguage = 'mr'
    } = req.body || {};

    const finalFileName = sanitizeFileName(fileName || req.file.originalname || `${name}_kundli.pdf`);
    const driveFile = await uploadPdfToGoogleDrive(req.file.buffer, finalFileName);

    const savedPdf = await SavedPdf.create({
      name: String(name || 'Kundli Report').trim(),
      birthDate: String(birthDate || '').trim(),
      birthTime: String(birthTime || '').trim(),
      birthPlace: String(birthPlace || '').trim(),
      fileName: finalFileName,
      fileSize: Number(driveFile.size || req.file.size || req.file.buffer.length || 0),
      yogaLanguage: yogaLanguage === 'en' ? 'en' : 'mr',
      driveFileId: driveFile.id,
      driveWebViewLink: driveFile.webViewLink || '',
      driveDownloadLink: driveFile.webContentLink || '',
      createdBy: (req.user && req.user.username) || ''
    });

    return res.status(201).json({
      success: true,
      pdf: savedPdf
    });
  } catch (error) {
    const driveMessage =
      (error.response && error.response.data && error.response.data.error && (error.response.data.error.message || error.response.data.error_description)) ||
      (error.response && error.response.data && error.response.data.error_description) ||
      error.message;
    console.error('Upload Saved PDF Error:', driveMessage);
    return res.status(500).json({
      success: false,
      error: driveMessage || 'Failed to upload PDF to Google Drive.'
    });
  }
};

exports.listSavedPdfs = async (req, res) => {
  try {
    let pdfs = await SavedPdf.find().sort({ createdAt: -1 }).lean();

    if (pdfs.length > 0 && isGoogleDriveConfigured()) {
      try {
        const activeDriveIds = await listActiveGoogleDriveFileIds();
        const staleMongoIds = [];
        const activePdfs = [];

        for (const pdf of pdfs) {
          if (pdf.driveFileId && activeDriveIds.has(pdf.driveFileId)) {
            activePdfs.push(pdf);
            continue;
          }

          let stillExists = false;
          try {
            stillExists = await isGoogleDriveFileActive(pdf.driveFileId);
          } catch (checkErr) {
            // Preserve entry if Drive check failed transiently (e.g. rate limit/network)
            stillExists = true;
          }

          if (stillExists) {
            activePdfs.push(pdf);
          } else {
            staleMongoIds.push(pdf._id);
          }
        }

        if (staleMongoIds.length > 0) {
          await SavedPdf.deleteMany({ _id: { $in: staleMongoIds } });
        }

        pdfs = activePdfs;
      } catch (syncError) {
        console.error('Sync Saved PDFs with Google Drive Error:', syncError.message);
      }
    }

    return res.status(200).json({
      success: true,
      pdfs
    });
  } catch (error) {
    console.error('List Saved PDFs Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to load saved PDFs.'
    });
  }
};

exports.downloadSavedPdf = async (req, res) => {
  try {
    const savedPdf = await SavedPdf.findById(req.params.id).lean();
    if (!savedPdf) {
      return res.status(404).json({
        success: false,
        error: 'Saved PDF not found.'
      });
    }

    if (!isGoogleDriveConfigured()) {
      return res.status(503).json({
        success: false,
        error: 'Google Drive credentials are not configured in .env.'
      });
    }

    const activeOnDrive = await isGoogleDriveFileActive(savedPdf.driveFileId);
    if (!activeOnDrive) {
      await SavedPdf.deleteOne({ _id: savedPdf._id });
      return res.status(404).json({
        success: false,
        error: 'This PDF was deleted from Google Drive.'
      });
    }

    const fileBuffer = await downloadPdfFromGoogleDrive(savedPdf.driveFileId);
    const downloadName = sanitizeFileName(savedPdf.fileName);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
    res.setHeader('Content-Length', fileBuffer.length);
    return res.send(fileBuffer);
  } catch (error) {
    const status = error.response && error.response.status;
    if (status === 404 && req.params.id) {
      await SavedPdf.deleteOne({ _id: req.params.id }).catch(() => {});
      return res.status(404).json({
        success: false,
        error: 'This PDF was deleted from Google Drive.'
      });
    }
    const driveMessage =
      (error.response && error.response.data && error.response.data.error && error.response.data.error.message) ||
      error.message;
    console.error('Download Saved PDF Error:', driveMessage);
    return res.status(500).json({
      success: false,
      error: driveMessage || 'Failed to download PDF from Google Drive.'
    });
  }
};
