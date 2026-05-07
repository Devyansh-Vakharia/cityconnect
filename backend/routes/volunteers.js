const express = require('express');
const router = express.Router();
const { VolunteerEvent } = require('../models/Models');
const { protect, authorize } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const events = await VolunteerEvent.find({ status: { $in: ['upcoming','ongoing'] } }).sort('date');
    res.json({ success: true, data: events });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, authorize('official','admin'), async (req, res) => {
  try {
    const event = await VolunteerEvent.create(req.body);
    res.status(201).json({ success: true, data: event });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/:id/register', protect, async (req, res) => {
  try {
    const event = await VolunteerEvent.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.regCount >= event.maxSlots) return res.status(400).json({ success: false, message: 'Event full' });
    if (event.registrations.includes(req.user._id)) return res.status(400).json({ success: false, message: 'Already registered' });

    event.registrations.push(req.user._id);
    event.regCount += 1;
    await event.save();

    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 20 } });

    res.json({ success: true, data: event });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
