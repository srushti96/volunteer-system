const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    volunteerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    eventName: {
      type: String,
      required: true,
      trim: true,
    },
    participationDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['upcoming', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    hoursLogged: {
      type: Number,
      default: 0,
      min: 0,
      max: 24,
    },
  },
  { timestamps: true }
);

// Index for fast volunteer lookups
activitySchema.index({ volunteerId: 1, participationDate: -1 });

module.exports = mongoose.model('Activity', activitySchema);
