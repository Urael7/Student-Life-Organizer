const express = require('express');
const { authRequired } = require('../middleware/auth');

function createCrudRouter(Model) {
  const router = express.Router();

  router.use(authRequired);

  router.get('/', async (req, res, next) => {
    try {
      const items = await Model.find({ user: req.user.id }).sort({ createdAt: -1 });
      res.json(items);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const item = await Model.create({ ...req.body, user: req.user.id });
      res.status(201).json(item);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const item = await Model.findOne({ _id: req.params.id, user: req.user.id });

      if (!item) {
        return res.status(404).json({ message: 'Item not found' });
      }

      res.json(item);
    } catch (error) {
      next(error);
    }
  });

  router.patch('/:id', async (req, res, next) => {
    try {
      const item = await Model.findOneAndUpdate(
        { _id: req.params.id, user: req.user.id },
        req.body,
        { new: true }
      );

      if (!item) {
        return res.status(404).json({ message: 'Item not found' });
      }

      res.json(item);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const item = await Model.findOneAndDelete({ _id: req.params.id, user: req.user.id });

      if (!item) {
        return res.status(404).json({ message: 'Item not found' });
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = {
  createCrudRouter,
};