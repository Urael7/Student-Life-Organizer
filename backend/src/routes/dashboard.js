const express = require('express');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const Notification = require('../models/Notification');
const Resource = require('../models/Resource');
const Schedule = require('../models/Schedule');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.use(authRequired);

router.get('/summary', async (req, res, next) => {
  try {
    const [assignments, exams, notifications, resources, transactions, budgets, schedule] = await Promise.all([
      Assignment.find({ user: req.user.id }),
      Exam.find({ user: req.user.id }),
      Notification.find({ user: req.user.id }),
      Resource.find({ user: req.user.id }),
      Transaction.find({ user: req.user.id }),
      Budget.find({ user: req.user.id }),
      Schedule.find({ user: req.user.id }),
    ]);

    const budget = budgets.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0] || null;

    const income = transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const expense = transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const completedTasks = assignments.filter((a) => a.completed).length;
    const pendingTasks = assignments.filter((a) => !a.completed).length;
    const activeCourses = new Set(schedule.map((s) => s.subject)).size;
    const studyHours = schedule.length * 3 + completedTasks * 2;

    res.json({
      counts: {
        assignments: assignments.length,
        completedTasks,
        pendingTasks,
        activeCourses,
        studyHours,
        upcomingExams: exams.filter((exam) => exam.status === 'Upcoming').length,
        notifications: notifications.length,
        unreadNotifications: notifications.filter((notification) => !notification.read).length,
        resources: resources.length,
        transactions: transactions.length,
      },
      finance: {
        income,
        expense,
        net: income - expense,
        budget,
      },
      recentAssignments: assignments.slice(0, 3),
      recentNotifications: notifications.slice(0, 3),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
