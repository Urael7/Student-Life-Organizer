const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    month: { type: String, default: 'Current Month' },
    used: { type: Number, default: 0 },
    limit: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Budget', budgetSchema);