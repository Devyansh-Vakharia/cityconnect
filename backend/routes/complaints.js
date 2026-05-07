const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { notifyComplaintUpdate, createNotification } = require('../middleware/notify');
const sendSMS = require('../utils/sendSMS');

// AI category detection from image tags (simplified mapping)
const detectCategory = (tags = []) => {
  const map = {
    pothole: 'pothole', road: 'pothole', crack: 'pothole',
    garbage: 'garbage', trash: 'garbage', waste: 'garbage', litter: 'garbage',
    light: 'streetlight', lamp: 'streetlight', dark: 'streetlight',
    water: 'water', pipe: 'water', flood: 'water', leak: 'water',
    tree: 'tree', fallen: 'tree',
    sewage: 'sewage', drain: 'sewage',
  };
  for (const tag of tags) {
    const key = tag.toLowerCase();
    if (map[key]) return map[key];
  }
  return null;
};

// GET /api/complaints — public feed with filters
router.get('/', async (req, res) => {
  try {
    const { status, category, ward, page = 1, limit = 20, sort = '-createdAt' } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (ward) query['location.ward'] = ward;

    const total = await Complaint.countDocuments(query);
    const complaints = await Complaint.find(query)
      .populate('submittedBy', 'name ward')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    res.json({ success: true, data: complaints, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/complaints/:id

router.get('/:id', async (req, res) => {
  try {
    let query = { ticketId: req.params.id };
    // Only try ObjectId if 24 hex chars (Mongo _id format)
    if (/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
      query.$or = [{ _id: req.params.id }, { ticketId: req.params.id }];
    }
    const c = await Complaint.findOne(query)
      .populate('submittedBy', 'name ward avatar')
      .populate('assignedTo', 'name email')
      .populate('comments.user', 'name avatar');
    if (!c) return res.status(404).json({ success: false, message: 'Complaint not found' });
    res.json({ success: true, data: c });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


// POST /api/complaints — submit new complaint
router.post('/', protect, upload.array('media', 5), async (req, res) => {
  try {
    const { title, description, category, ward, address, lat, lng, isAnonymous } = req.body;

    // Handle uploaded files
    const media = (req.files || []).map(f => ({
      url: `/uploads/${f.filename}`,
      type: f.mimetype.startsWith('video') ? 'video' : 'image',
      aiTags: []
    }));

    // AI category detection (stub — replace with Cloudinary AI or Google Vision)
    const aiCategory = detectCategory(media.flatMap(m => m.aiTags));

    const complaint = await Complaint.create({
      title, description,
      category: category || aiCategory || 'other',
      aiDetectedCategory: aiCategory,
      location: {
        address, ward,
        coordinates: lat && lng ? { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] } : undefined
      },
      media,
      submittedBy: req.user._id,
      isAnonymous: isAnonymous === 'true',
    });

    // Add status history
    complaint.statusHistory.push({ status: 'submitted', note: 'Complaint submitted', updatedBy: req.user._id });
    await complaint.save();

    // Award citizen points
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 10 } });
    const user = await User.findById(req.user._id);

    if (user && user.phone) {
      console.log("SMS BLOCK RUNNING");
      console.log("PHONE:", user.phone);
      console.log("NAME:", user.name);
      console.log("TICKET:", complaint.ticketId);

      await sendSMS(
        user.phone,
        `CityConnectHub: Your complaint has been registered successfully. Ticket ID: ${complaint.ticketId}`
      );
    }

    res.status(201).json({ success: true, data: complaint });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/complaints/:id/upvote — community upvote
router.put('/:id/upvote', protect, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Not found' });

    const idx = complaint.upvotes.indexOf(req.user._id);
    if (idx > -1) {
      complaint.upvotes.splice(idx, 1);
      complaint.upvoteCount = Math.max(0, complaint.upvoteCount - 1);
    } else {
      complaint.upvotes.push(req.user._id);
      complaint.upvoteCount += 1;
    }

    // Recalculate priority score
    const categoryWeights = { pothole: 2, water: 3, sewage: 3, streetlight: 1, garbage: 1 };
    const w = categoryWeights[complaint.category] || 1;
    complaint.priorityScore = complaint.upvoteCount * w;
    if (complaint.priorityScore > 50) complaint.priority = 'critical';
    else if (complaint.priorityScore > 20) complaint.priority = 'high';
    else if (complaint.priorityScore > 10) complaint.priority = 'medium';

    await complaint.save();
    res.json({ success: true, upvoteCount: complaint.upvoteCount, priority: complaint.priority });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/complaints/:id/comment
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Not found' });
    complaint.comments.push({ user: req.user._id, text: req.body.text });
    await complaint.save();
    res.json({ success: true, data: complaint.comments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/complaints/:id/status — officials only
router.put('/:id/status', protect, authorize('official', 'admin'), async (req, res) => {
  try {
    const { status, note, department, expectedDate, resolutionNote } = req.body;
    const complaint = await Complaint.findById(req.params.id).populate('submittedBy');
    if (!complaint) return res.status(404).json({ success: false, message: 'Not found' });

    complaint.status = status;
    if (department) complaint.department = department;
    if (expectedDate) complaint.expectedDate = expectedDate;
    if (resolutionNote) complaint.resolutionNote = resolutionNote;
    if (status === 'resolved') complaint.resolvedAt = new Date();

    complaint.statusHistory.push({ status, note, updatedBy: req.user._id });
    await complaint.save();

    // Notify user
    if (complaint.submittedBy) {
      await notifyComplaintUpdate(complaint, complaint.submittedBy);
    }

    res.json({ success: true, data: complaint });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/complaints/:id/rate — citizen rates resolved complaint
router.put('/:id/rate', protect, async (req, res) => {
  try {
    const { rating, ratingNote } = req.body;
    const complaint = await Complaint.findOneAndUpdate(
      { _id: req.params.id, submittedBy: req.user._id, status: 'resolved' },
      { rating, ratingNote },
      { new: true }
    );
    if (!complaint) return res.status(404).json({ success: false, message: 'Not found or not resolved' });
    res.json({ success: true, data: complaint });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/complaints/user/mine
router.get('/user/mine', protect, async (req, res) => {
  try {
    const complaints = await Complaint.find({ submittedBy: req.user._id }).sort('-createdAt').lean();
    res.json({ success: true, data: complaints });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/complaints/stats/summary
router.get('/stats/summary', async (req, res) => {
  try {
    const stats = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const byCategory = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }, { $limit: 10 }
    ]);
    const total = await Complaint.countDocuments();
    res.json({ success: true, data: { total, byStatus: stats, byCategory } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
