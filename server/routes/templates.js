const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/templateController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', ctrl.listTemplates);
router.get('/:id', ctrl.getTemplate);

// Only admins with 'template.manage' can create/edit templates
router.post('/', authorize('template.manage'), ctrl.createTemplate);
router.put('/:id', authorize('template.manage'), ctrl.updateTemplate);
router.delete('/:id', authorize('template.manage'), ctrl.deleteTemplate);

module.exports = router;