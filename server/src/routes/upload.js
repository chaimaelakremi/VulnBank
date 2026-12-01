// KYC document upload.
// Vuln: Unrestricted file upload -> webshell (flag: file_upload).
// INSECURE: any file saved under /uploads which is served statically (served dir).
// FIXED: extension/mime allow-list + random name + stored outside the executable/served path.
const express = require('express');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const pool = require('../db/pool');
const { isFixed } = require('../vuln/flags');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const SERVED_DIR = path.join(__dirname, '..', '..', 'uploads');          // statically served (insecure sink)
const SAFE_DIR = path.join(__dirname, '..', '..', 'uploads_safe');       // NOT served
fs.mkdirSync(SERVED_DIR, { recursive: true });
fs.mkdirSync(SAFE_DIR, { recursive: true });

const ALLOWED_EXT = ['.png', '.jpg', '.jpeg', '.pdf'];
const ALLOWED_MIME = ['image/png', 'image/jpeg', 'application/pdf'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, req._fixedUpload ? SAFE_DIR : SERVED_DIR),
  filename: (req, file, cb) => {
    if (req._fixedUpload) {
      // random name, forced safe extension
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, crypto.randomBytes(12).toString('hex') + ext);
    } else {
      // INSECURE: keep the attacker-controlled name (e.g. shell.php, shell.html)
      cb(null, file.originalname);
    }
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!req._fixedUpload) return cb(null, true); // INSECURE: accept anything
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXT.includes(ext) || !ALLOWED_MIME.includes(file.mimetype)) {
      return cb(new Error('file type not allowed'));
    }
    cb(null, true);
  },
});

// Decide secure/insecure BEFORE multer runs (multer callbacks read req._fixedUpload).
async function setMode(req, res, next) {
  req._fixedUpload = await isFixed('file_upload');
  next();
}

router.post('/', requireAuth, setMode, (req, res) => {
  upload.single('document')(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'no file' });
    const servedPath = req._fixedUpload
      ? null // not web-accessible
      : '/uploads/' + encodeURIComponent(req.file.filename);
    await pool.query('INSERT INTO documents (user_id, filename, path) VALUES (?,?,?)',
      [req.user.sub, req.file.originalname, req.file.path]);
    res.json({ ok: true, filename: req.file.filename, url: servedPath,
      note: req._fixedUpload ? 'stored in non-served directory' : 'stored in web-served /uploads' });
  });
});

router.get('/mine', requireAuth, async (req, res) => {
  const [rows] = await pool.query('SELECT id, filename, path FROM documents WHERE user_id = ? ORDER BY id DESC', [req.user.sub]);
  res.json({ documents: rows });
});

module.exports = { router, SERVED_DIR };
