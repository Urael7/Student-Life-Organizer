const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    visibility: { type: String, enum: ['public', 'private', 'course'], default: 'public' },
    courseCode: { type: String, default: '' },
    originalName: { type: String, default: '' },
    fileName: { type: String, default: '' },
    fileId: { type: mongoose.Schema.Types.ObjectId, default: null },
    mimeType: { type: String, default: '' },
    fileSize: { type: Number, default: 0 },
    downloads: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resource', resourceSchema);