const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const Resource = require('../models/Resource');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.use(authRequired);

function getBucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'resourceUploads',
  });
}

router.get('/', async (req, res, next) => {
  try {
    const resources = await Resource.find({
      $or: [
        { user: req.user.id },
        { visibility: 'public' }
      ]
    })
    .populate('user', 'name')
    .sort({ createdAt: -1 });
    res.json(resources);
  } catch (error) {
    next(error);
  }
});

router.post('/', upload.array('files', 10), async (req, res, next) => {
  try {
    const files = req.files || [];
    const bucket = getBucket();
    const createdResources = [];

    for (const file of files) {
      const uploadStream = bucket.openUploadStream(file.originalname, {
        contentType: file.mimetype,
      });

      await new Promise((resolve, reject) => {
        uploadStream.on('error', reject);
        uploadStream.on('finish', resolve);
        uploadStream.end(file.buffer);
      });

      const resource = await Resource.create({
        title: req.body.title,
        description: req.body.description || '',
        category: req.body.category,
        tags: normalizeTags(req.body.tags),
        visibility: req.body.visibility || 'public',
        courseCode: req.body.courseCode || '',
        user: req.user.id,
        originalName: file.originalname,
        fileName: file.originalname,
        fileId: uploadStream.id,
        mimeType: file.mimetype,
        fileSize: file.size,
        downloads: 0,
      });

      createdResources.push(resource);
    }

    res.status(201).json({ resources: createdResources });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/download', async (req, res, next) => {
  try {
    const resource = await Resource.findOne({
      _id: req.params.id,
      $or: [
        { user: req.user.id },
        { visibility: 'public' }
      ]
    });

    if (!resource || !resource.fileId) {
      return res.status(404).json({ message: 'File not found' });
    }

    resource.downloads = Number(resource.downloads || 0) + 1;
    await resource.save();

    res.setHeader('Content-Type', resource.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${resource.originalName || resource.fileName}"`);

    getBucket().openDownloadStream(resource.fileId).on('error', next).pipe(res);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const resource = await Resource.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    res.json(resource);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const resource = await Resource.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    if (resource.fileId) {
      await getBucket().delete(resource.fileId);
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

function normalizeTags(tags) {
  if (!tags) {
    return [];
  }

  if (Array.isArray(tags)) {
    return tags.map((tag) => tag.trim()).filter(Boolean);
  }

  return String(tags)
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

module.exports = router;