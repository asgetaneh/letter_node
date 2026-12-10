// routes/users.js
const router = require('express').Router();
const ctrl = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate); // all user routes require login

router.get('/',     authorize('user.read'),   ctrl.listUsers);
router.get('/:id',  authorize('user.read'),   ctrl.getUser);
router.post('/',    authorize('user.create'), ctrl.createUser);
router.put('/:id',  authorize('user.update'), ctrl.updateUser);
router.delete('/:id', authorize('user.delete'), ctrl.deleteUser);

// Role assignment
router.post('/:id/roles',   authorize('role.manage'), ctrl.assignRoles);
router.delete('/:id/roles/:roleId', authorize('role.manage'), ctrl.removeRole);

module.exports = router;