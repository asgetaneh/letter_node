const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/officeController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// Only admins with 'office.manage' can create/edit offices
router.get('/', ctrl.listOffices);
router.post('/', authorize('office.manage'), ctrl.createOffice);
router.put('/:id', authorize('office.manage'), ctrl.updateOffice);
router.delete('/:id', authorize('office.manage'), ctrl.deleteOffice);

module.exports = router;