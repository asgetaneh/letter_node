const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/letterController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', ctrl.searchLetters);       // <--- Check this name
router.get('/:id', ctrl.getLetterDetails); // <--- Check this name
router.post('/', ctrl.createLetter);       // <--- Check this name

module.exports = router;