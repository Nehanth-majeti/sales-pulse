const express = require('express');
const router = express.Router();
const {
  createCheckout,
  handleWebhook,
  getInvoices,
  cancelSubscription,
  resumeSubscription,
  getMySubscription,
} = require('../controllers/billing.controller');
const { protect } = require('../middleware/auth');

// Webhook uses raw body (set in app.js before express.json())
router.post('/webhook', handleWebhook);

// Protected routes
router.use(protect);
router.post('/checkout', createCheckout);
router.get('/invoices', getInvoices);
router.get('/subscription', getMySubscription);
router.post('/cancel', cancelSubscription);
router.post('/resume', resumeSubscription);

module.exports = router;
