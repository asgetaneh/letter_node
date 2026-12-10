const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/roleController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', authorize('role.manage'), ctrl.listRoles);
router.post('/', authorize('role.manage'), ctrl.createRole);
router.put('/:id', authorize('role.manage'), ctrl.updateRole);
router.delete('/:id', authorize('role.manage'), ctrl.deleteRole);

module.exports = router;