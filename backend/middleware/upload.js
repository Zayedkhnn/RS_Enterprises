const multer = require('multer');
const path = require('path');
const fs = require('fs');

const mkDir = (dir) => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); };

const storage = (folder) => multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', folder);
    mkDir(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${folder}_${Date.now()}${ext}`);
  }
});

const imageFilter = (req, file, cb) => {
  if (/image\/(jpeg|png|webp|gif)/.test(file.mimetype)) cb(null, true);
  else cb(new Error('Only JPG, PNG, WEBP, GIF allowed'), false);
};

const docFilter = (req, file, cb) => {
  const allowed = ['.pdf', '.doc', '.docx'];
  if (allowed.includes(path.extname(file.originalname).toLowerCase())) cb(null, true);
  else cb(new Error('Only PDF, DOC, DOCX allowed'), false);
};

module.exports = {
  uploadImage:  multer({ storage: storage('images'),  fileFilter: imageFilter, limits: { fileSize: 10 * 1024 * 1024 } }),
  uploadResume: multer({ storage: storage('resumes'), fileFilter: docFilter,   limits: { fileSize: 5  * 1024 * 1024 } }),
  uploadGallery:multer({ storage: storage('gallery'), fileFilter: imageFilter, limits: { fileSize: 10 * 1024 * 1024 } }),
};
