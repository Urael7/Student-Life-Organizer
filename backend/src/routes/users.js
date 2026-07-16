const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const User = require('../models/User');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

function getAvatarBucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'avatarUploads',
  });
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    major: user.major,
    year: user.year,
    studentId: user.studentId,
    bio: user.bio,
    address: user.address,
    dateOfBirth: user.dateOfBirth,
    avatarUrl: user.avatarUrl,
    theme: user.theme,
  };
}

router.use(authRequired);

router.get('/me', async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.get('/me/avatar', async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.avatarFileId) {
      return res.status(404).json({ message: 'No avatar uploaded' });
    }

    res.setHeader('Content-Type', req.file?.mimetype || 'image/jpeg');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    getAvatarBucket().openDownloadStream(user.avatarFileId).on('error', next).pipe(res);
  } catch (error) {
    next(error);
  }
});

router.post('/me/avatar', upload.single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image uploaded' });
    }

    if (!req.file.mimetype.startsWith('image/')) {
      return res.status(400).json({ message: 'File must be an image' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const bucket = getAvatarBucket();

    if (user.avatarFileId) {
      try {
        await bucket.delete(user.avatarFileId);
      } catch {
        // ignore missing gridfs file
      }
    }

    const uploadStream = bucket.openUploadStream(`avatar-${user._id}`, {
      contentType: req.file.mimetype,
    });

    await new Promise((resolve, reject) => {
      uploadStream.on('error', reject);
      uploadStream.on('finish', resolve);
      uploadStream.end(req.file.buffer);
    });

    user.avatarFileId = uploadStream.id;
    user.avatarUrl = `/api/v1/users/me/avatar?v=${Date.now()}`;
    await user.save();

    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.patch('/me', async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'email',
      'phone',
      'major',
      'year',
      'studentId',
      'bio',
      'address',
      'dateOfBirth',
      'avatarUrl',
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = field === 'email' ? String(req.body[field]).toLowerCase().trim() : req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    if (updates.email) {
      const existingUser = await User.findOne({
        email: updates.email,
        _id: { $ne: req.user.id },
      });

      if (existingUser) {
        return res.status(409).json({ message: 'Email already exists' });
      }
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.patch('/me/theme', async (req, res, next) => {
  try {
    const theme = req.body.theme === 'dark' ? 'dark' : 'light';
    const user = await User.findByIdAndUpdate(req.user.id, { theme }, { new: true });
    res.json({ theme: user.theme });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
