const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const Assignment = require('../models/Assignment');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

router.use(authRequired);

function getBucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'assignmentSubmissions',
  });
}

router.get('/', async (req, res, next) => {
  try {
    const items = await Assignment.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const item = await Assignment.create({ ...req.body, user: req.user.id });
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await Assignment.findOne({ _id: req.params.id, user: req.user.id });
    if (!item) return res.status(404).json({ message: 'Assignment not found' });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const item = await Assignment.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Assignment not found' });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Assignment.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!item) return res.status(404).json({ message: 'Assignment not found' });
    if (item.submissionFileId) {
      try {
        await getBucket().delete(item.submissionFileId);
      } catch {
        // ignore missing gridfs file
      }
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.post('/:id/submit', upload.single('file'), async (req, res, next) => {
  try {
    const assignment = await Assignment.findOne({ _id: req.params.id, user: req.user.id });
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const bucket = getBucket();

    if (assignment.submissionFileId) {
      try {
        await bucket.delete(assignment.submissionFileId);
      } catch {
        // ignore missing gridfs file
      }
    }

    const uploadStream = bucket.openUploadStream(req.file.originalname, {
      contentType: req.file.mimetype,
    });

    await new Promise((resolve, reject) => {
      uploadStream.on('error', reject);
      uploadStream.on('finish', resolve);
      uploadStream.end(req.file.buffer);
    });

    assignment.submissionFileId = uploadStream.id;
    assignment.submissionOriginalName = req.file.originalname;
    assignment.submissionMimeType = req.file.mimetype;
    assignment.submissionFileSize = req.file.size;
    assignment.submittedAt = new Date();
    assignment.completed = true;
    assignment.status = 'Completed';
    await assignment.save();

    res.json(assignment);
  } catch (error) {
    next(error);
  }
});

router.get('/:id/download', async (req, res, next) => {
  try {
    const assignment = await Assignment.findOne({ _id: req.params.id, user: req.user.id });
    if (!assignment || !assignment.submissionFileId) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    res.setHeader('Content-Type', assignment.submissionMimeType || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${assignment.submissionOriginalName || 'submission'}"`
    );

    getBucket().openDownloadStream(assignment.submissionFileId).on('error', next).pipe(res);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
