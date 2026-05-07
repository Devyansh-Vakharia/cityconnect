// routes/transit.js
const express = require('express');
const r = express.Router();

// Mock transit data — in production connect to BEST/Metro APIs
r.get('/updates', async (req, res) => {
  res.json({
    success: true,
    data: [
      { route: 'Metro Line 1 (Versova–Ghatkopar)', status: 'normal', delay: 0, message: 'Running on schedule' },
      { route: 'Metro Line 2A (Dahisar–D.N. Nagar)', status: 'delay', delay: 8, message: '8-min delay due to signal work' },
      { route: 'BEST 302 (Bandra–Borivali)', status: 'disruption', delay: 0, message: 'Route diverted via Western Express Highway' },
      { route: 'Central Railway (CSMT–Thane)', status: 'normal', delay: 0, message: 'All services on time' },
      { route: 'Harbour Line (CSMT–Panvel)', status: 'delay', delay: 12, message: 'Track maintenance at Wadala' },
    ]
  });
});

module.exports = r;
