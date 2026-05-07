const mongoose = require('mongoose');

// ─── DOCUMENT APPLICATION ────────────────────────────────
const documentApplicationSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:        { type: String, enum: ['birth_cert','death_cert','property_tax','building_permit','noc','marriage_cert','domicile'], required: true },
  status:      { type: String, enum: ['pending','under_review','approved','rejected','ready'], default: 'pending' },
  formData:    { type: mongoose.Schema.Types.Mixed },
  documents:   [{ name: String, url: String, publicId: String }],
  signature:   { type: String },  // base64 e-signature
  trackingId:  { type: String, unique: true },
  remarks:     String,
  fee:         Number,
  paidAt:      Date,
  approvedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  downloadUrl: String,
}, { timestamps: true });

// ─── BILL PAYMENT ────────────────────────────────────────
const billSchema = new mongoose.Schema({
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  billType:      { type: String, enum: ['property_tax','water','electricity'], required: true },
  billNumber:    String,
  amount:        Number,
  dueDate:       Date,
  status:        { type: String, enum: ['pending','paid','overdue'], default: 'pending' },
  paidAt:        Date,
  paymentMethod: String,
  transactionId: String,
  period:        String,  // e.g. "Q2 2026"
  autoReminder:  { type: Boolean, default: true },
}, { timestamps: true });

// ─── APPOINTMENT ─────────────────────────────────────────
const appointmentSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:        { type: String, enum: ['ward_office','passport','ration_card','property','birth_death','other'], required: true },
  office:      String,
  date:        { type: Date, required: true },
  timeSlot:    String,
  purpose:     String,
  status:      { type: String, enum: ['booked','confirmed','completed','cancelled','no_show'], default: 'booked' },
  tokenNumber: String,
  notes:       String,
}, { timestamps: true });

// ─── RTI REQUEST ─────────────────────────────────────────
const rtiSchema = new mongoose.Schema({
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject:         { type: String, required: true },
  department:      { type: String, required: true },
  description:     { type: String, required: true },
  specificQueries: [String],
  status:          { type: String, enum: ['submitted','acknowledged','processing','responded','appealed','closed'], default: 'submitted' },
  trackingId:      { type: String, unique: true },
  response:        String,
  respondedAt:     Date,
  deadline:        Date,   // 30 days by law
  attachments:     [{ name: String, url: String }],
  fee:             { type: Number, default: 10 },  // ₹10 RTI fee
  feePaid:         { type: Boolean, default: false },
}, { timestamps: true });

// ─── BUDGET ITEM ─────────────────────────────────────────
const budgetSchema = new mongoose.Schema({
  year:       Number,
  ward:       String,
  department: String,
  category:   String,
  allocated:  Number,
  spent:      Number,
  project:    String,
  description:String,
  status:     { type: String, enum: ['planned','ongoing','completed','cancelled'] },
  startDate:  Date,
  endDate:    Date,
}, { timestamps: true });

// ─── POLL ────────────────────────────────────────────────
const pollSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: String,
  options:     [{ text: String, votes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], voteCount: { type: Number, default: 0 } }],
  ward:        String,
  status:      { type: String, enum: ['active','closed'], default: 'active' },
  endsAt:      Date,
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  totalVotes:  { type: Number, default: 0 },
  category:    String,
}, { timestamps: true });

// ─── VOLUNTEER ───────────────────────────────────────────
const volunteerSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event:       {
    title:       String,
    description: String,
    type:        { type: String, enum: ['cleanup','tree_planting','disaster_relief','awareness','other'] },
    date:        Date,
    location:    String,
    organizer:   String,
    maxSlots:    Number,
  },
  status:      { type: String, enum: ['registered','attended','cancelled'], default: 'registered' },
}, { timestamps: true });

const volunteerEventSchema = new mongoose.Schema({
  title:        { type: String, required: true },
  description:  String,
  type:         { type: String, enum: ['cleanup','tree_planting','disaster_relief','awareness','other'] },
  date:         { type: Date, required: true },
  location:     String,
  ward:         String,
  organizer:    String,
  maxSlots:     { type: Number, default: 50 },
  registrations:[{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  regCount:     { type: Number, default: 0 },
  status:       { type: String, enum: ['upcoming','ongoing','completed','cancelled'], default: 'upcoming' },
  image:        String,
}, { timestamps: true });

// ─── LOST & FOUND ────────────────────────────────────────
const lostFoundSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:        { type: String, enum: ['lost','found'], required: true },
  category:    { type: String, enum: ['person','pet','belongings','vehicle','other'], required: true },
  title:       { type: String, required: true },
  description: String,
  location:    String,
  date:        Date,
  contact:     String,
  images:      [{ url: String }],
  status:      { type: String, enum: ['active','resolved'], default: 'active' },
}, { timestamps: true });

// ─── NOTIFICATION ────────────────────────────────────────
const notificationSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:     String,
  message:   String,
  type:      { type: String, enum: ['complaint_update','bill_reminder','appointment','poll','emergency','general'] },
  read:      { type: Boolean, default: false },
  data:      mongoose.Schema.Types.Mixed,
}, { timestamps: true });

module.exports = {
  DocumentApplication: mongoose.model('DocumentApplication', documentApplicationSchema),
  Bill:                mongoose.model('Bill', billSchema),
  Appointment:         mongoose.model('Appointment', appointmentSchema),
  RTI:                 mongoose.model('RTI', rtiSchema),
  Budget:              mongoose.model('Budget', budgetSchema),
  Poll:                mongoose.model('Poll', pollSchema),
  Volunteer:           mongoose.model('Volunteer', volunteerSchema),
  VolunteerEvent:      mongoose.model('VolunteerEvent', volunteerEventSchema),
  LostFound:           mongoose.model('LostFound', lostFoundSchema),
  Notification:        mongoose.model('Notification', notificationSchema),
};
