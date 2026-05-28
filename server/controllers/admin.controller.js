const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Plan = require('../models/Plan');
const { createAuditLog } = require('../utils/audit');
const stripeService = require('../services/stripe.service');

// @route POST /api/admin/users
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    let stripeCustomerId = null;
    try {
      const customer = await stripeService.createCustomer(email, name);
      stripeCustomerId = customer.id;
    } catch (err) {
      console.error('Stripe customer creation failed:', err.message);
    }

    const user = await User.create({ name, email, password, role, stripeCustomerId });

    await createAuditLog(req.user._id, 'ADMIN_CREATED_USER', { email, role });

    res.status(201).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/admin/users
exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search = '', role } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (role) query.role = role;

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: users,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/admin/users/:id/role
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['admin', 'manager', 'user'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });

    await createAuditLog(req.user._id, 'USER_ROLE_UPDATED', {
      targetUser: req.params.id,
      newRole: role,
    });

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/admin/users/:id/status
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });

    await createAuditLog(req.user._id, 'USER_STATUS_UPDATED', {
      targetUser: req.params.id,
      isActive,
    });

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await createAuditLog(req.user._id, 'USER_DELETED', { targetUser: req.params.id });

    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/admin/subscriptions
exports.getSubscriptions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = status ? { status } : {};

    const subs = await Subscription.find(query)
      .populate('userId', 'name email')
      .populate('planId', 'name price billingCycle')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Subscription.countDocuments(query);

    res.status(200).json({
      success: true,
      data: subs,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/admin/plans
exports.createPlan = async (req, res, next) => {
  try {
    const plan = await Plan.create(req.body);
    await createAuditLog(req.user._id, 'PLAN_CREATED', { planId: plan._id });
    res.status(201).json({ success: true, data: plan });
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/admin/plans/:id
exports.updatePlan = async (req, res, next) => {
  try {
    const plan = await Plan.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!plan) return res.status(404).json({ message: 'Plan not found' });

    await createAuditLog(req.user._id, 'PLAN_UPDATED', { planId: req.params.id });
    res.status(200).json({ success: true, data: plan });
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/admin/plans/:id
exports.deletePlan = async (req, res, next) => {
  try {
    const plan = await Plan.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ message: 'Plan not found' });

    await createAuditLog(req.user._id, 'PLAN_DELETED', { planId: req.params.id });
    res.status(200).json({ success: true, message: 'Plan deleted' });
  } catch (error) {
    next(error);
  }
};
