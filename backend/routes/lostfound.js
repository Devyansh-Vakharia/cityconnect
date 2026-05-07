// routes/lostfound.js
const express = require('express');
const router = express.Router();
const { LostFound } = require('../models/Models');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', async (req, res) => {
  try {
    const { type, category, status = 'active' } = req.query;
    const q = { status };
    if (type) q.type = type;
    if (category) q.category = category;
    const items = await LostFound.find(q).populate('user','name').sort('-createdAt');
    res.json({ success: true, data: items });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, upload.array('images', 4), async (req, res) => {
  try {
    const images = (req.files || []).map(f => ({ url: `/uploads/${f.filename}` }));
    const item = await LostFound.create({ user: req.user._id, images, ...req.body });
    res.status(201).json({ success: true, data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id/resolve', protect, async (req, res) => {
  try {
    const item = await LostFound.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status: 'resolved' }, { new: true }
    );
    res.json({ success: true, data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
