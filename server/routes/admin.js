const express = require('express');
const router = express.Router();
const {
  createUser,
  getUsers,
  updateUserRole,
  updateUserStatus,
  deleteUser,
  getSubscriptions,
  createPlan,
  updatePlan,
  deletePlan,
} = require('../controllers/admin.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

router.use(protect);
router.use(authorize('admin'));

router.get('/users', getUsers);
router.post('/users', createUser);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);

router.get('/subscriptions', getSubscriptions);

router.post('/plans', createPlan);
router.put('/plans/:id', updatePlan);
router.delete('/plans/:id', deletePlan);

module.exports = router;
