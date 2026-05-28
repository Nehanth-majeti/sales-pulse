const express = require('express');
const router = express.Router();
const {
  getOverview,
  getRevenueTrend,
  getUserGrowth,
  getSubscriptionStats,
} = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

router.use(protect);
router.use(authorize('admin', 'manager'));

router.get('/overview', getOverview);
router.get('/revenue', getRevenueTrend);
router.get('/users', getUserGrowth);
router.get('/subscriptions', getSubscriptionStats);

module.exports = router;
