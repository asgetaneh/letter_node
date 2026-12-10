// server/routes/auth.js
const express = require('express');
const router = express.Router();          // ← Bug 1 fixed
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');      // ← Bug 2 fixed
const User = require('../models/User');
const Role = require('../models/Role'); 

router.post('/register', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });

    res.status(201).json({
      message: 'User created',
      user: { id: user._id, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);                            // ← pass to global error handler
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    console.log('User found:', user.email);       // ← Bug 3 fixed

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { userId: user._id, role: user.roles },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
        // Fetch the user's roles and extract permissions
    const populatedUser = await User.findById(user._id).populate('roles');
    const permissions = [
      ...new Set(populatedUser.roles.flatMap(r => r.permissions || [])),
    ];

    res.json({ 
       token,
       role: user.roles,
       user: { 
        id: user._id,
        email: user.email,
        roles: populatedUser.roles.map(r => r.name),
        permissions: permissions // <--- THIS IS CRUCIAL FOR THE SIDEBAR
         } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;                  // ← required, or app.use() gets nothing