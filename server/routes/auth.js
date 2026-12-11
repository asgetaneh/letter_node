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
    const user = await User.findOne({ email: email.toLowerCase().trim() }).populate('roles');
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    console.log('User found:', user.email);       // ← Bug 3 fixed

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });
        // 1. Calculate the permissions from the user's roles
    const permissions = [
        ...new Set(user.roles.flatMap(role => role.permissions || [])),
      ];
    const token = jwt.sign(
      { 
        userId: user._id,
        role: user.roles,
        permissions: permissions
       },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
     

    res.json({ 
       token,
       role: user.roles,
       user: { 
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        roles: user.roles.map(r => r.name),
        permissions: permissions // <--- Add this!
         } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;                  // ← required, or app.use() gets nothing