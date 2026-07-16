const express = require('express');
const Transaction = require('../models/Transaction');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.use(authRequired);

router.get('/spending', async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id });
    const monthly = aggregateMonthly(transactions);
    const categories = aggregateCategories(transactions);

    res.json({ monthly, categories });
  } catch (error) {
    next(error);
  }
});

function aggregateMonthly(transactions) {
  const buckets = new Map();

  for (const transaction of transactions) {
    const date = new Date(transaction.date);

    if (Number.isNaN(date.getTime())) {
      continue;
    }

    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    buckets.set(key, (buckets.get(key) || 0) + Number(transaction.amount || 0) * (transaction.type === 'expense' ? 1 : -1));
  }

  return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, amount]) => ({ month, amount }));
}

function aggregateCategories(transactions) {
  const totals = new Map();

  for (const transaction of transactions) {
    if (transaction.type !== 'expense') {
      continue;
    }

    totals.set(transaction.category, (totals.get(transaction.category) || 0) + Number(transaction.amount || 0));
  }

  const totalAmount = [...totals.values()].reduce((sum, value) => sum + value, 0) || 1;

  return [...totals.entries()]
    .map(([name, amount]) => ({
      name,
      amount,
      percentage: Math.round((amount / totalAmount) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);
}

module.exports = router;