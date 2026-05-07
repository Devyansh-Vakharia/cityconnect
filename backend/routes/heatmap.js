// routes/heatmap.js
const express = require('express');
const r = express.Router();
const Complaint = require('../models/Complaint');

r.get('/', async (req, res) => {
  try {
    const { ward, status } = req.query;
    const q = { 'location.coordinates': { $exists: true } };
    if (ward) q['location.ward'] = ward;
    if (status) q.status = status;

    const points = await Complaint.find(q)
      .select('location.coordinates location.ward category status upvoteCount title ticketId createdAt')
      .lean();

    const formatted = points.map(p => ({
      lat: p.location?.coordinates?.coordinates?.[1],
      lng: p.location?.coordinates?.coordinates?.[0],
      ward: p.location?.ward,
      category: p.category, status: p.status,
      weight: p.upvoteCount + 1,
      title: p.title, ticketId: p.ticketId,
      createdAt: p.createdAt
    })).filter(p => p.lat && p.lng);

    res.json({ success: true, data: formatted });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = r;
