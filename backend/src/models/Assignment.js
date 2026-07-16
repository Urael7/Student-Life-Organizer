const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    dueDate: { type: String, required: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    status: { type: String, enum: ['Pending', 'Completed', 'Overdue'], default: 'Pending' },
    completed: { type: Boolean, default: false },
    submissionFileId: { type: mongoose.Schema.Types.ObjectId, default: null },
    submissionOriginalName: { type: String, default: '' },
    submissionMimeType: { type: String, default: '' },
    submissionFileSize: { type: Number, default: 0 },
    submittedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assignment', assignmentSchema);