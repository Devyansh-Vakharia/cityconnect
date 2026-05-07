const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true },
  phone:      { type: String, required: true },
  password:   { type: String, required: true, minlength: 6 },
  role:       { type: String, enum: ['citizen', 'official', 'admin'], default: 'citizen' },
  ward:       { type: String },
  address:    { type: String },
  avatar:     { type: String },
  isVerified: { type: Boolean, default: false },
  pushToken:  { type: String },
  smsOptIn:   { type: Boolean, default: true },
  emailOptIn: { type: Boolean, default: true },
  points:     { type: Number, default: 0 },   // civic engagement score
  badges:     [{ type: String }],
  createdAt:  { type: Date, default: Date.now }
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function(entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
