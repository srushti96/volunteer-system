const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:     { type: String, required: true, minlength: 8, select: false },
    role:         { type: String, enum: ['admin', 'volunteer'], default: 'volunteer' },
    phone:        { type: String, default: '' },
    address:      { type: String, default: '' },
    skills:       { type: [String], default: [] },
    availability: { type: String, enum: ['Full-time', 'Part-time', 'Weekends', 'Weekdays', 'Evenings', 'Flexible'], default: 'Flexible' },
    status:       { type: String, enum: ['active', 'pending', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Instance method for password comparison
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Strip password from JSON output by default
userSchema.set('toJSON', {
  transform: (_, obj) => { delete obj.password; return obj; },
});

module.exports = mongoose.model('User', userSchema);
