const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { nanoid } = require('nanoid');
const { getDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(uploadsDir));

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `${nanoid()}${ext}`);
  }
});
const upload = multer({ storage });

// Demo-Only Auth Configuration
const DEMO_USER = { username: 'admin', password: 'admin123' };
const DEMO_TOKEN = 'demo-govt-token-123';

function requireAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (authHeader === `Bearer ${DEMO_TOKEN}`) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized' });
}

// Routes
// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 2. Govt Demo Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username === DEMO_USER.username && password === DEMO_USER.password) {
    return res.json({ token: DEMO_TOKEN });
  }
  return res.status(401).json({ error: 'Invalid credentials' });
});

// 3. Citizen Report Issue (Multipart Form Data OR base64 photo)
app.post('/api/report', upload.single('photo'), async (req, res) => {
  try {
    const { type, title, description, lat, lng, aadhaarLast4, urgency, photoBase64 } = req.body;
    let photoUrl = '';

    if (req.file) {
      photoUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
    } else if (photoBase64 && photoBase64.startsWith('data:image')) {
      photoUrl = photoBase64;
    }

    const issue = {
      id: nanoid(),
      type: type || 'other',
      title: title || '',
      description: description || '',
      lat: parseFloat(lat) || 28.6139,
      lng: parseFloat(lng) || 77.2090,
      aadhaarLast4: aadhaarLast4 || 'DEMO',
      photoUrl: photoUrl,
      urgency: urgency || 'medium',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    const db = await getDb();
    db.data.issues.unshift(issue);
    await db.write();

    res.status(201).json(issue);
  } catch (err) {
    console.error('Error creating report:', err);
    res.status(500).json({ error: 'Failed to create report' });
  }
});

// 4. Get All Issues (with optional filters)
app.get('/api/issues', async (req, res) => {
  try {
    const db = await getDb();
    let issues = db.data.issues || [];

    const { type, status, urgency } = req.query;
    if (type && type !== 'all') {
      issues = issues.filter(i => String(i.type).toLowerCase() === String(type).toLowerCase());
    }
    if (status && status !== 'all') {
      issues = issues.filter(i => String(i.status).toLowerCase() === String(status).toLowerCase());
    }
    if (urgency && urgency !== 'all') {
      issues = issues.filter(i => String(i.urgency || '').toLowerCase() === String(urgency).toLowerCase());
    }

    res.json(issues);
  } catch (err) {
    console.error('Error fetching issues:', err);
    res.status(500).json({ error: 'Failed to fetch issues' });
  }
});

// 5. Update Issue Status (Protected)
app.put('/api/issues/:id/status', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    const validStatuses = ['pending', 'in-progress', 'resolved'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const db = await getDb();
    const issue = (db.data.issues || []).find(i => String(i.id) === String(id));
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    issue.status = status;
    if (remarks) issue.remarks = remarks;
    issue.updatedAt = new Date().toISOString();
    await db.write();

    res.json(issue);
  } catch (err) {
    console.error('Error updating status:', err);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`CivicFix Backend running at http://localhost:${PORT}`);
});
