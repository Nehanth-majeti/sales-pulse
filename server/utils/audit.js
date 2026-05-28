const AuditLog = require('../models/AuditLog');

const createAuditLog = async (userId, action, metadata = {}) => {
  try {
    await AuditLog.create({ userId, action, metadata });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
};

module.exports = { createAuditLog };
