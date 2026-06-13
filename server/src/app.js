const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/error');

const app = express();

// ─── Global Middleware ──────────────────────────────────────────────────────
app.use(helmet());
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
  : ['http://localhost:5173'];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '10mb' }));

// ─── Health Check ──────────────────────────────────────────────────────────
app.get('/api/v1/health', (_req, res) => {
  res.json({ success: true, message: 'API is running' });
});

// ─── Routes ────────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);

// TODO: Add remaining route groups
// app.use('/api/v1/students', require('./routes/studentRoutes'));
// app.use('/api/v1/companies', require('./routes/companyRoutes'));
// app.use('/api/v1/jobs', require('./routes/jobRoutes'));
// app.use('/api/v1/applications', require('./routes/applicationRoutes'));
// app.use('/api/v1/placements', require('./routes/placementRoutes'));
// app.use('/api/v1/notifications', require('./routes/notificationRoutes'));
// app.use('/api/v1/stats', require('./routes/statsRoutes'));

// ─── 404 Handler ───────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ─── Global Error Handler ──────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
