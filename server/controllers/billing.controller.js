const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');
const Plan = require('../models/Plan');
const User = require('../models/User');
const stripeService = require('../services/stripe.service');
const { createAuditLog } = require('../utils/audit');

// @route POST /api/billing/checkout
exports.createCheckout = async (req, res, next) => {
  try {
    const { planId } = req.body;
    const user = req.user;

    const plan = await Plan.findById(planId);
    if (!plan || !plan.stripePriceId) {
      return res.status(404).json({ message: 'Plan not found or not configured in Stripe' });
    }

    if (!user.stripeCustomerId) {
      return res.status(400).json({ message: 'No Stripe customer ID found. Please contact support.' });
    }

    const session = await stripeService.createCheckoutSession({
      customerId: user.stripeCustomerId,
      priceId: plan.stripePriceId,
      successUrl: `${process.env.CLIENT_URL}/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${process.env.CLIENT_URL}/billing?canceled=true`,
    });

    await createAuditLog(user._id, 'CHECKOUT_INITIATED', { planId, sessionId: session.id });

    res.status(200).json({ success: true, url: session.url });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/billing/webhook
exports.handleWebhook = async (req, res) => {
  let event;
  try {
    event = stripeService.constructWebhookEvent(
      req.body,
      req.headers['stripe-signature']
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = event.data.object;
        const user = await User.findOne({ stripeCustomerId: sub.customer });
        if (!user) break;

        const stripePriceId = sub.items.data[0]?.price?.id;
        const plan = await Plan.findOne({ stripePriceId });

        await Subscription.findOneAndUpdate(
          { stripeSubscriptionId: sub.id },
          {
            userId: user._id,
            planId: plan?._id,
            stripeSubscriptionId: sub.id,
            status: sub.status,
            currentPeriodStart: new Date(sub.current_period_start * 1000),
            currentPeriodEnd: new Date(sub.current_period_end * 1000),
            cancelAtPeriodEnd: sub.cancel_at_period_end,
          },
          { upsert: true, new: true }
        );
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        await Subscription.findOneAndUpdate(
          { stripeSubscriptionId: sub.id },
          { status: 'canceled' }
        );
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        const user = await User.findOne({ stripeCustomerId: invoice.customer });
        if (!user) break;

        await Payment.findOneAndUpdate(
          { stripeInvoiceId: invoice.id },
          {
            userId: user._id,
            amount: invoice.amount_paid / 100,
            currency: invoice.currency,
            status: 'paid',
            stripeInvoiceId: invoice.id,
            invoiceUrl: invoice.hosted_invoice_url,
            paymentDate: new Date(invoice.created * 1000),
          },
          { upsert: true, new: true }
        );
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const user = await User.findOne({ stripeCustomerId: invoice.customer });
        if (!user) break;

        await Payment.findOneAndUpdate(
          { stripeInvoiceId: invoice.id },
          {
            userId: user._id,
            amount: invoice.amount_due / 100,
            currency: invoice.currency,
            status: 'failed',
            stripeInvoiceId: invoice.id,
          },
          { upsert: true, new: true }
        );

        await Subscription.findOneAndUpdate(
          { userId: user._id, status: 'active' },
          { status: 'past_due' }
        );
        break;
      }
    }
  } catch (err) {
    console.error('Webhook processing error:', err.message);
  }

  res.json({ received: true });
};

// @route GET /api/billing/invoices
exports.getInvoices = async (req, res, next) => {
  try {
    if (!req.user.stripeCustomerId) {
      return res.status(200).json({ success: true, invoices: [] });
    }

    const { data: invoices } = await stripeService.getInvoices(req.user.stripeCustomerId);
    const formatted = invoices.map((inv) => ({
      id: inv.id,
      amount: inv.amount_paid / 100,
      currency: inv.currency,
      status: inv.status,
      date: new Date(inv.created * 1000),
      url: inv.hosted_invoice_url,
      pdf: inv.invoice_pdf,
    }));

    res.status(200).json({ success: true, invoices: formatted });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/billing/cancel
exports.cancelSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      userId: req.user._id,
      status: { $in: ['active', 'trialing'] },
    });

    if (!subscription) {
      return res.status(404).json({ message: 'No active subscription found' });
    }

    await stripeService.cancelSubscription(subscription.stripeSubscriptionId, true);
    subscription.cancelAtPeriodEnd = true;
    await subscription.save();

    await createAuditLog(req.user._id, 'SUBSCRIPTION_CANCELED', {
      subscriptionId: subscription._id,
    });

    res.status(200).json({ success: true, message: 'Subscription will cancel at period end' });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/billing/resume
exports.resumeSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      userId: req.user._id,
      cancelAtPeriodEnd: true,
    });

    if (!subscription) {
      return res.status(404).json({ message: 'No subscription scheduled for cancellation' });
    }

    await stripeService.resumeSubscription(subscription.stripeSubscriptionId);
    subscription.cancelAtPeriodEnd = false;
    await subscription.save();

    await createAuditLog(req.user._id, 'SUBSCRIPTION_RESUMED', {
      subscriptionId: subscription._id,
    });

    res.status(200).json({ success: true, message: 'Subscription resumed successfully' });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/billing/subscription
exports.getMySubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user._id })
      .populate('planId')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, subscription });
  } catch (error) {
    next(error);
  }
};
