const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    day: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    room: { type: String, required: true, trim: true },
    professor: { type: String, required: true, trim: true },
    color: { type: String, default: 'bg-blue-200 border-blue-500' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Schedule', scheduleSchema);