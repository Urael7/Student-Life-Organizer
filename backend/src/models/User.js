const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, default: '' },
    major: { type: String, default: 'Computer Science' },
    year: { type: String, default: 'Junior' },
    studentId: { type: String, default: '' },
    bio: { type: String, default: '' },
    address: { type: String, default: '' },
    dateOfBirth: { type: String, default: '' },
    avatarUrl: { type: String, default: '/default-avatar.svg' },
    avatarFileId: { type: mongoose.Schema.Types.ObjectId, default: null },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);