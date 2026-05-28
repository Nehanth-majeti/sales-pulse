import api from './api';

export const getAnalyticsOverview = () => api.get('/analytics/overview');
export const getRevenueTrend = () => api.get('/analytics/revenue');
export const getUserGrowth = () => api.get('/analytics/users');
export const getSubscriptionStats = () => api.get('/analytics/subscriptions');
