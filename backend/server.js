const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// ─── MIDDLEWARE ───
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── DATABASE ───
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rsenterprises')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// ─── ROUTES ───
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/projects',     require('./routes/projects'));
app.use('/api/services',     require('./routes/services'));
app.use('/api/contact',      require('./routes/contact'));
app.use('/api/careers',      require('./routes/careers'));
app.use('/api/gallery',      require('./routes/gallery'));
app.use('/api/testimonials', require('./routes/testimonials'));
app.use('/api/admin',        require('./routes/admin'));

// ─── HEALTH CHECK ───
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// ─── ERROR HANDLER ───
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 RS Enterprises API running on port ${PORT}`));
