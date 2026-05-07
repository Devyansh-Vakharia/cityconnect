const express = require('express');
const router = express.Router();
const { Poll } = require('../models/Models');
const { protect, authorize } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const polls = await Poll.find({ status: 'active' }).sort('-createdAt');
    res.json({ success: true, data: polls });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, authorize('official','admin'), async (req, res) => {
  try {
    const poll = await Poll.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: poll });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/:id/vote', protect, async (req, res) => {
  try {
    const { optionIndex } = req.body;
    const poll = await Poll.findById(req.params.id);
    if (!poll || poll.status !== 'active') return res.status(400).json({ success: false, message: 'Poll not active' });

    // Remove any existing votes by this user
    poll.options.forEach(opt => {
      const idx = opt.votes.indexOf(req.user._id);
      if (idx > -1) { opt.votes.splice(idx, 1); opt.voteCount = Math.max(0, opt.voteCount - 1); poll.totalVotes = Math.max(0, poll.totalVotes - 1); }
    });

    // Cast vote
    if (optionIndex >= 0 && optionIndex < poll.options.length) {
      poll.options[optionIndex].votes.push(req.user._id);
      poll.options[optionIndex].voteCount += 1;
      poll.totalVotes += 1;
    }
    await poll.save();
    res.json({ success: true, data: poll });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
