import api from './api';

export const getUsers = (params) => api.get('/admin/users', { params });
export const createUser = (data) => api.post('/admin/users', data);
export const updateUserRole = (id, role) => api.put(`/admin/users/${id}/role`, { role });
export const updateUserStatus = (id, isActive) => api.put(`/admin/users/${id}/status`, { isActive });
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);
export const getAdminSubscriptions = (params) => api.get('/admin/subscriptions', { params });
export const createPlan = (data) => api.post('/admin/plans', data);
export const updatePlan = (id, data) => api.put(`/admin/plans/${id}`, data);
export const deletePlan = (id) => api.delete(`/admin/plans/${id}`);
