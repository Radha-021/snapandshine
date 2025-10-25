const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

const uploadDir = path.join(__dirname, 'uploads');
const dbFile = path.join(__dirname, 'photos.json');

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
if (!fs.existsSync(dbFile)) fs.writeFileSync(dbFile, '[]');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.random().toString(36).substr(2, 8);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

app.use(express.static(__dirname));

app.post('/api/upload', upload.single('photo'), (req, res) => {
  const { person, department, quote } = req.body;
  const newEntry = {
    id: Date.now(),
    filename: req.file.filename,
    person,
    department,
    quote,
    createdAt: new Date().toISOString()
  };
  const db = JSON.parse(fs.readFileSync(dbFile));
  db.unshift(newEntry);
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
  res.json({ message: 'Photo uploaded locally', photo: newEntry });
});

app.get('/api/uploads', (req, res) => {
  const db = JSON.parse(fs.readFileSync(dbFile));
  res.json(db);
});

app.listen(PORT, () => {
  console.log(`🚀 Local server running at http://localhost:${PORT}`);
});
