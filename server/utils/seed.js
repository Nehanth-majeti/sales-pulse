require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Plan = require('../models/Plan');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');

const connectDB = require('../config/db');

const seedData = async (skipConnect = false) => {
  if (!skipConnect) {
    await connectDB();
  }

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    console.log('Demo data already exists. Skipping seed.');
    return false;
  }

  // Clear existing data
  await User.deleteMany();
  await Plan.deleteMany();
  await Subscription.deleteMany();
  await Payment.deleteMany();
  console.log('Cleared existing data');

  // Create plans
  const plans = await Plan.insertMany([
    {
      name: 'Starter',
      price: 9,
      billingCycle: 'monthly',
      features: ['Up to 5 users', '10GB storage', 'Basic analytics', 'Email support'],
      stripePriceId: 'price_starter_monthly',
      order: 1,
    },
    {
      name: 'Pro',
      price: 29,
      billingCycle: 'monthly',
      features: ['Up to 25 users', '100GB storage', 'Advanced analytics', 'Priority support', 'API access'],
      stripePriceId: 'price_pro_monthly',
      order: 2,
    },
    {
      name: 'Enterprise',
      price: 99,
      billingCycle: 'monthly',
      features: ['Unlimited users', 'Unlimited storage', 'Custom analytics', '24/7 support', 'API access', 'Custom integrations', 'SLA guarantee'],
      stripePriceId: 'price_enterprise_monthly',
      order: 3,
    },
  ]);
  console.log(`Created ${plans.length} plans`);

  // Create users
  const users = await User.create([
    {
      name: 'Admin User',
      email: 'admin@saasplatform.com',
      password: 'Admin@123',
      role: 'admin',
      stripeCustomerId: 'cus_admin_test',
    },
    {
      name: 'Manager User',
      email: 'manager@saasplatform.com',
      password: 'Manager@123',
      role: 'manager',
      stripeCustomerId: 'cus_manager_test',
    },
    {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'User@1234',
      role: 'user',
      stripeCustomerId: 'cus_john_test',
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'User@1234',
      role: 'user',
      stripeCustomerId: 'cus_jane_test',
    },
    {
      name: 'Bob Wilson',
      email: 'bob@example.com',
      password: 'User@1234',
      role: 'user',
      stripeCustomerId: 'cus_bob_test',
    },
  ]);
  console.log(`Created ${users.length} users`);

  // Create subscriptions
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

  await Subscription.insertMany([
    {
      userId: users[2]._id,
      planId: plans[1]._id,
      stripeSubscriptionId: 'sub_john_pro',
      status: 'active',
      currentPeriodStart: now,
      currentPeriodEnd: nextMonth,
    },
    {
      userId: users[3]._id,
      planId: plans[0]._id,
      stripeSubscriptionId: 'sub_jane_starter',
      status: 'active',
      currentPeriodStart: now,
      currentPeriodEnd: nextMonth,
    },
    {
      userId: users[4]._id,
      planId: plans[2]._id,
      stripeSubscriptionId: 'sub_bob_enterprise',
      status: 'active',
      currentPeriodStart: now,
      currentPeriodEnd: nextMonth,
    },
  ]);
  console.log('Created sample subscriptions');

  // Create sample payments over last 6 months
  const payments = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 15);
    payments.push(
      { userId: users[2]._id, amount: 29, currency: 'usd', status: 'paid', stripeInvoiceId: `inv_john_${i}`, paymentDate: date },
      { userId: users[3]._id, amount: 9, currency: 'usd', status: 'paid', stripeInvoiceId: `inv_jane_${i}`, paymentDate: date },
      { userId: users[4]._id, amount: 99, currency: 'usd', status: 'paid', stripeInvoiceId: `inv_bob_${i}`, paymentDate: date }
    );
  }
  // Add a couple failed payments
  payments.push(
    { userId: users[2]._id, amount: 29, currency: 'usd', status: 'failed', stripeInvoiceId: 'inv_failed_1', paymentDate: now },
  );
  await Payment.insertMany(payments);
  console.log(`Created ${payments.length} payments`);

  console.log('\n=== SEED COMPLETE ===');
  console.log('Admin:   admin@saasplatform.com / Admin@123');
  console.log('Manager: manager@saasplatform.com / Manager@123');
  console.log('User:    john@example.com / User@1234');

  return true;
};

if (require.main === module) {
  seedData()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seedData };
