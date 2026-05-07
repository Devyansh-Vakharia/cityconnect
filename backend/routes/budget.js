// budget.js
const express = require('express');
const r = express.Router();
const { Budget } = require('../models/Models');
const { protect, authorize } = require('../middleware/auth');

r.get('/', async (req, res) => {
  try {
    const { year = new Date().getFullYear(), ward } = req.query;
    const q = { year: Number(year) };
    if (ward) q.ward = ward;
    const data = await Budget.find(q).sort('department');
    const totals = await Budget.aggregate([
      { $match: q },
      { $group: { _id: '$department', allocated: { $sum: '$allocated' }, spent: { $sum: '$spent' } } }
    ]);
    res.json({ success: true, data, totals });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

r.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const item = await Budget.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = r;
