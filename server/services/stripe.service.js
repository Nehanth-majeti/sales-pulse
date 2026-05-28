const Stripe = require('stripe');

const stripeSecretKey = process.env.STRIPE_SECRET_KEY || '';
const isDemoMode = !stripeSecretKey || stripeSecretKey.includes('dummy') || stripeSecretKey.includes('test_dummy');
const stripe = isDemoMode ? null : new Stripe(stripeSecretKey);

const createCustomer = async (email, name) => {
  if (isDemoMode) {
    return { id: `cus_demo_${Date.now()}` };
  }
  return stripe.customers.create({ email, name });
};

const createCheckoutSession = async ({ customerId, priceId, successUrl, cancelUrl }) => {
  if (isDemoMode) {
    return {
      id: 'demo_checkout_session',
      url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/billing?demo=true`,
    };
  }

  return stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    mode: 'subscription',
    success_url: successUrl,
    cancel_url: cancelUrl,
    allow_promotion_codes: true,
  });
};

const cancelSubscription = async (stripeSubscriptionId, atPeriodEnd = true) => {
  if (isDemoMode) {
    return { id: stripeSubscriptionId, status: 'trialing' };
  }

  if (atPeriodEnd) {
    return stripe.subscriptions.update(stripeSubscriptionId, {
      cancel_at_period_end: true,
    });
  }
  return stripe.subscriptions.cancel(stripeSubscriptionId);
};

const resumeSubscription = async (stripeSubscriptionId) => {
  if (isDemoMode) {
    return { id: stripeSubscriptionId, status: 'active' };
  }

  return stripe.subscriptions.update(stripeSubscriptionId, {
    cancel_at_period_end: false,
  });
};

const getInvoices = async (customerId) => {
  if (isDemoMode) {
    return { data: [] };
  }

  return stripe.invoices.list({ customer: customerId, limit: 20 });
};

const constructWebhookEvent = (payload, sig) => {
  if (isDemoMode) {
    throw new Error('Stripe is not configured for demo mode');
  }

  return stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET);
};

module.exports = {
  stripe,
  createCustomer,
  createCheckoutSession,
  cancelSubscription,
  resumeSubscription,
  getInvoices,
  constructWebhookEvent,
};
