const express = require('express');
const router = express.Router();
const { RTI } = require('../models/Models');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const genRTIId = () => `RTI-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

router.get('/', protect, async (req, res) => {
  try {
    const rtis = await RTI.find({ user: req.user._id }).sort('-createdAt');
    res.json({ success: true, data: rtis });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, upload.array('attachments', 3), async (req, res) => {
  try {
    const attachments = (req.files || []).map(f => ({ name: f.originalname, url: `/uploads/${f.filename}` }));
    const deadline = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    const rti = await RTI.create({
      user: req.user._id,
      trackingId: genRTIId(),
      deadline,
      attachments,
      ...req.body,
      specificQueries: typeof req.body.specificQueries === 'string'
        ? JSON.parse(req.body.specificQueries)
        : req.body.specificQueries
    });
    res.status(201).json({ success: true, data: rti });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const rti = await RTI.findOne({ $or: [{ _id: req.params.id }, { trackingId: req.params.id }] });
    if (!rti) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rti });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id/respond', protect, authorize('official','admin'), async (req, res) => {
  try {
    const rti = await RTI.findByIdAndUpdate(req.params.id,
      { ...req.body, respondedAt: new Date(), status: 'responded' }, { new: true });
    res.json({ success: true, data: rti });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
