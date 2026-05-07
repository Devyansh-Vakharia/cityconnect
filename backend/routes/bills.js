// routes/bills.js
const express = require('express');
const router = express.Router();
const { Bill } = require('../models/Models');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const bills = await Bill.find({ user: req.user._id }).sort('-dueDate');
    res.json({ success: true, data: bills });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const bill = await Bill.create({ user: req.user._id, ...req.body });
    res.status(201).json({ success: true, data: bill });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id/pay', protect, async (req, res) => {
  try {
    const { paymentMethod, transactionId } = req.body;
    const bill = await Bill.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status: 'paid', paidAt: new Date(), paymentMethod, transactionId },
      { new: true }
    );
    if (!bill) return res.status(404).json({ success: false, message: 'Bill not found' });
    res.json({ success: true, data: bill });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
