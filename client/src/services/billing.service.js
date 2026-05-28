import api from './api';

export const getPlans = () => api.get('/plans');
export const createCheckout = (planId) => api.post('/billing/checkout', { planId });
export const getInvoices = () => api.get('/billing/invoices');
export const getMySubscription = () => api.get('/billing/subscription');
export const cancelSubscription = () => api.post('/billing/cancel');
export const resumeSubscription = () => api.post('/billing/resume');
