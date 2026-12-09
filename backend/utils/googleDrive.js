const axios = require('axios');
const crypto = require('crypto');

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';
const GOOGLE_DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function getDriveConfig() {
  const clientId = (process.env.GOOGLE_DRIVE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GOOGLE_DRIVE_CLIENT_SECRET || '').trim();
  const refreshToken = (process.env.GOOGLE_DRIVE_REFRESH_TOKEN || '').trim();
  const serviceEmail = (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '').trim();
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim();
  const folderId = (process.env.GOOGLE_DRIVE_FOLDER_ID || '').trim();

  return {
    hasOAuth: Boolean(clientId && clientSecret && refreshToken),
    hasServiceAccount: Boolean(serviceEmail && privateKey),
    clientId,
    clientSecret,
    refreshToken,
    serviceEmail,
    privateKey,
    folderId
  };
}

function isGoogleDriveConfigured() {
  const cfg = getDriveConfig();
  return cfg.hasOAuth || cfg.hasServiceAccount;
}

async function getGoogleDriveAccessToken() {
  const cfg = getDriveConfig();

  if (cfg.hasOAuth) {
    const params = new URLSearchParams({
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      refresh_token: cfg.refreshToken,
      grant_type: 'refresh_token'
    });

    const response = await axios.post(GOOGLE_TOKEN_URL, params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    if (!response.data || !response.data.access_token) {
      throw new Error('Failed to obtain Google Drive OAuth access token.');
    }

    return response.data.access_token;
  }

  if (cfg.hasServiceAccount) {
    const now = Math.floor(Date.now() / 1000);
    const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const payload = base64UrlEncode(
      JSON.stringify({
        iss: cfg.serviceEmail,
        scope: 'https://www.googleapis.com/auth/drive.file',
        aud: GOOGLE_TOKEN_URL,
        exp: now + 3600,
        iat: now
      })
    );

    const signingInput = `${header}.${payload}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signingInput);
    signer.end();
    const signature = signer
      .sign(cfg.privateKey, 'base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    const assertion = `${signingInput}.${signature}`;
    const params = new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion
    });

    const response = await axios.post(GOOGLE_TOKEN_URL, params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    if (!response.data || !response.data.access_token) {
      throw new Error('Failed to obtain Google Drive Service Account access token.');
    }

    return response.data.access_token;
  }

  throw new Error(
    'Google Drive credentials are not configured in .env (set GOOGLE_DRIVE_CLIENT_ID, GOOGLE_DRIVE_CLIENT_SECRET, and GOOGLE_DRIVE_REFRESH_TOKEN).'
  );
}

/**
 * Upload a PDF buffer to Google Drive using multipart upload.
 * @param {Buffer} fileBuffer
 * @param {string} fileName
 * @returns {Promise<Object>} Google Drive file metadata
 */
async function uploadPdfToGoogleDrive(fileBuffer, fileName) {
  const accessToken = await getGoogleDriveAccessToken();
  const { folderId } = getDriveConfig();

  const metadata = {
    name: fileName,
    mimeType: 'application/pdf',
    ...(folderId ? { parents: [folderId] } : {})
  };

  const boundary = `kundli_pdf_${crypto.randomBytes(16).toString('hex')}`;
  const metadataPart = Buffer.from(
    `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: application/pdf\r\n\r\n`,
    'utf8'
  );
  const closingBoundary = Buffer.from(`\r\n--${boundary}--`, 'utf8');
  const body = Buffer.concat([metadataPart, fileBuffer, closingBoundary]);

  const response = await axios.post(
    `${GOOGLE_DRIVE_UPLOAD_URL}?uploadType=multipart&supportsAllDrives=true&fields=id,name,size,webViewLink,webContentLink`,
    body,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
        'Content-Length': body.length
      },
      maxBodyLength: Infinity,
      maxContentLength: Infinity
    }
  );

  return response.data;
}

/**
 * Download a PDF file stream/buffer from Google Drive by file ID.
 * @param {string} driveFileId
 * @returns {Promise<Buffer>}
 */
async function downloadPdfFromGoogleDrive(driveFileId) {
  const accessToken = await getGoogleDriveAccessToken();
  const url = `${GOOGLE_DRIVE_FILES_URL}/${encodeURIComponent(driveFileId)}?alt=media&supportsAllDrives=true`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    },
    responseType: 'arraybuffer'
  });

  return Buffer.from(response.data);
}

/**
 * List IDs of all non-trashed PDF files visible in Google Drive.
 * @returns {Promise<Set<string>>}
 */
async function listActiveGoogleDriveFileIds() {
  const accessToken = await getGoogleDriveAccessToken();
  const activeIds = new Set();
  let pageToken = '';

  do {
    const params = new URLSearchParams({
      q: "trashed = false and mimeType = 'application/pdf'",
      fields: 'nextPageToken,files(id)',
      pageSize: '1000',
      includeItemsFromAllDrives: 'true',
      supportsAllDrives: 'true'
    });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const response = await axios.get(`${GOOGLE_DRIVE_FILES_URL}?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });

    const files = (response.data && response.data.files) || [];
    files.forEach((f) => {
      if (f && f.id) activeIds.add(f.id);
    });

    pageToken = (response.data && response.data.nextPageToken) || '';
  } while (pageToken);

  return activeIds;
}

/**
 * Check whether a specific Google Drive file still exists and is not trashed.
 * @param {string} driveFileId
 * @returns {Promise<boolean>}
 */
async function isGoogleDriveFileActive(driveFileId) {
  if (!driveFileId) return false;
  const accessToken = await getGoogleDriveAccessToken();
  const url = `${GOOGLE_DRIVE_FILES_URL}/${encodeURIComponent(driveFileId)}?fields=id,trashed&supportsAllDrives=true`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    return Boolean(response.data && response.data.id && response.data.trashed !== true);
  } catch (error) {
    const status = error.response && error.response.status;
    if (status === 404) {
      return false;
    }
    throw error;
  }
}

module.exports = {
  isGoogleDriveConfigured,
  uploadPdfToGoogleDrive,
  downloadPdfFromGoogleDrive,
  listActiveGoogleDriveFileIds,
  isGoogleDriveFileActive
};
