const express = require('express');
const Budget = require('../models/Budget');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.use(authRequired);

router.get('/current', async (req, res, next) => {
  try {
    const budget = await Budget.findOne({ user: req.user.id }).sort({ updatedAt: -1 });

    res.json({ budget });
  } catch (error) {
    next(error);
  }
});

router.put('/current', async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { user: req.user.id },
      {
        month: req.body.month || 'Current Month',
        used: Number(req.body.used || 0),
        limit: Number(req.body.limit || 0),
        user: req.user.id,
      },
      { new: true, upsert: true }
    );

    res.json({ budget });
  } catch (error) {
    next(error);
  }
});

module.exports = router;