const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Office = require('../models/Office');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/:model', async (req, res) => {
  try {
    let data = [];
    if (req.params.model === 'User') {
      data = await User.find({ isActive: true }).select('fullName email');
    } else if (req.params.model === 'Office') {
      data = await Office.find().select('name code');
    }
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;