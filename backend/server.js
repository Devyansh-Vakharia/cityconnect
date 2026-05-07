require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests'
});

app.use('/api/', limiter);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

mongoose.connect(
  process.env.MONGO_URI || 'mongodb://localhost:27017/cityconnect',
  {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  }
)
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB error:', err));

app.get('/', (req, res) => {
  res.send('CityConnect API is running');
});


// ================= ROUTES =================

app.use('/api/auth',         require('./routes/auth'));
app.use('/api/complaints',   require('./routes/complaints'));
app.use('/api/documents',    require('./routes/documents'));
app.use('/api/bills',        require('./routes/bills'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/rti',          require('./routes/rti'));
app.use('/api/budget',       require('./routes/budget'));
app.use('/api/polls',        require('./routes/polls'));
app.use('/api/heatmap',      require('./routes/heatmap'));
app.use('/api/volunteers',   require('./routes/volunteers'));
app.use('/api/environment',  require('./routes/environment'));
app.use('/api/transit',      require('./routes/transit'));
app.use('/api/emergency',    require('./routes/emergency'));
app.use('/api/lostfound',    require('./routes/lostfound'));
app.use('/api/notifications',require('./routes/notifications'));

// ✅ SMS ROUTE ADDED
app.use('/api/sms', require('./routes/sms'));


// ================= FRONTEND =================

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});


// ================= HEALTH CHECK =================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date()
  });
});


// ================= ERROR HANDLER =================

app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});


// ================= SERVER =================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 CityConnect API running on port ${PORT}`);
});