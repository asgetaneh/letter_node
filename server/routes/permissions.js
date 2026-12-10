const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/permissionController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', ctrl.listPermissions);
router.post('/', authorize('role.manage'), ctrl.createPermission);
router.delete('/:id', authorize('role.manage'), ctrl.deletePermission);

module.exports = router;