const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status:    { type: String },
  note:      { type: String },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  timestamp: { type: Date, default: Date.now }
});

const complaintSchema = new mongoose.Schema({
  // Identity
  ticketId:    { type: String, unique: true },  // auto-generated e.g. CC-2026-001234
  title:       { type: String, required: true },
  description: { type: String, required: true },

  // Classification
  category: {
    type: String,
    enum: ['pothole','streetlight','garbage','water','sewage','tree','encroachment',
           'noise','electricity','road','footpath','park','building','other'],
    required: true
  },
  subcategory: String,
  aiDetectedCategory: String,   // from image AI tagging
  priority: { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
  priorityScore: { type: Number, default: 0 },  // computed from upvotes + category weight

  // Location
location: {
  address: String,
  ward: String,
  pincode: String,

  coordinates: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
      default: 'Point'
    },

    coordinates: {
      type: [Number],
      required: true
    }
  }
},

  // Media
  media: [{
    url:      String,
    type:     { type: String, enum: ['image','video'] },
    publicId: String,
    aiTags:   [String]
  }],

  // Status
  status: {
    type: String,
    enum: ['submitted','verified','assigned','in_progress','resolved','closed','rejected'],
    default: 'submitted'
  },
  statusHistory: [statusHistorySchema],

  // Assignment
  assignedTo:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  department:     String,
  expectedDate:   Date,
  resolvedAt:     Date,
  resolutionNote: String,
  resolutionMedia:[{ url: String, type: String }],

  // Community
  upvotes:        [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  upvoteCount:    { type: Number, default: 0 },
  comments: [{
    user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text:      String,
    createdAt: { type: Date, default: Date.now }
  }],

  // Rating
  rating:       { type: Number, min: 1, max: 5 },
  ratingNote:   String,

  // Submitter
  submittedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isAnonymous:  { type: Boolean, default: false },

  createdAt:    { type: Date, default: Date.now }
}, { timestamps: true });

// Geo index for heatmap
complaintSchema.index({ 'location.coordinates': '2dsphere' });
complaintSchema.index({ status: 1, category: 1, createdAt: -1 });

// Auto-generate ticket ID
complaintSchema.pre('save', async function(next) {
  if (!this.ticketId) {
    const count = await mongoose.model('Complaint').countDocuments();
    this.ticketId = `CC-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Complaint', complaintSchema);
