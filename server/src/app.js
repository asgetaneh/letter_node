const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

// Middleware pipeline (order matters)
app.use(helmet());
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Health check — confirms the server is alive
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Routers (uncomment as you build them)
 app.use('/api/auth', require('../routes/auth'));
 app.use('/api/users', require('../routes/users'));
 app.use('/api/roles', require('../routes/roles'));
 app.use('/api/permissions', require('../routes/permissions'));
 app.use('/api/offices', require('../routes/offices'));
 app.use('/api/templates', require('../routes/templates'));
 app.use('/uploads', express.static('uploads'));
 app.use('/api/upload', require('../routes/upload'));
 app.use('/api/dropdowns', require('../routes/dropdowns'));
 app.use('/api/letters', require('../routes/letters'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler (must be last, must have 4 args)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

module.exports = app;
