const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');
const Plan = require('../models/Plan');

// @route GET /api/analytics/overview
exports.getOverview = async (req, res, next) => {
  try {
    const [totalUsers, activeUsers, activeSubscriptions, totalPayments, failedPayments] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isActive: true }),
        Subscription.countDocuments({ status: 'active' }),
        Payment.aggregate([
          { $match: { status: 'paid' } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        Payment.countDocuments({ status: 'failed' }),
      ]);

    const totalRevenue = totalPayments[0]?.total || 0;

    // Monthly revenue (current month)
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const monthlyRevenueResult = await Payment.aggregate([
      { $match: { status: 'paid', paymentDate: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const monthlyRevenue = monthlyRevenueResult[0]?.total || 0;

    // Canceled subs this month for churn rate
    const canceledThisMonth = await Subscription.countDocuments({
      status: 'canceled',
      updatedAt: { $gte: startOfMonth },
    });
    const churnRate =
      activeSubscriptions > 0
        ? ((canceledThisMonth / (activeSubscriptions + canceledThisMonth)) * 100).toFixed(2)
        : 0;

    const totalPaymentsCount = await Payment.countDocuments({ status: { $in: ['paid', 'failed'] } });
    const paidPaymentsCount = await Payment.countDocuments({ status: 'paid' });
    const paymentSuccessRate =
      totalPaymentsCount > 0 ? ((paidPaymentsCount / totalPaymentsCount) * 100).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        monthlyRevenue,
        annualRevenue: totalRevenue,
        activeSubscriptions,
        churnRate: parseFloat(churnRate),
        paymentSuccessRate: parseFloat(paymentSuccessRate),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/analytics/revenue
exports.getRevenueTrend = async (req, res, next) => {
  try {
    const months = 12;
    const start = new Date();
    start.setMonth(start.getMonth() - months + 1);
    start.setDate(1);
    start.setHours(0, 0, 0, 0);

    const revenueData = await Payment.aggregate([
      { $match: { status: 'paid', paymentDate: { $gte: start } } },
      {
        $group: {
          _id: {
            year: { $year: '$paymentDate' },
            month: { $month: '$paymentDate' },
          },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const formatted = revenueData.map((d) => ({
      month: `${d._id.year}-${String(d._id.month).padStart(2, '0')}`,
      revenue: d.revenue,
      transactions: d.count,
    }));

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/analytics/users
exports.getUserGrowth = async (req, res, next) => {
  try {
    const months = 12;
    const start = new Date();
    start.setMonth(start.getMonth() - months + 1);
    start.setDate(1);
    start.setHours(0, 0, 0, 0);

    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: start } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          newUsers: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const formatted = userGrowth.map((d) => ({
      month: `${d._id.year}-${String(d._id.month).padStart(2, '0')}`,
      newUsers: d.newUsers,
    }));

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/analytics/subscriptions
exports.getSubscriptionStats = async (req, res, next) => {
  try {
    // Plan distribution
    const planDist = await Subscription.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$planId',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'plans',
          localField: '_id',
          foreignField: '_id',
          as: 'plan',
        },
      },
      { $unwind: { path: '$plan', preserveNullAndEmpty: true } },
      {
        $project: {
          name: { $ifNull: ['$plan.name', 'Unknown'] },
          count: 1,
        },
      },
    ]);

    // Status breakdown
    const statusBreakdown = await Subscription.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        planDistribution: planDist,
        statusBreakdown: statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
      },
    });
  } catch (error) {
    next(error);
  }
};
