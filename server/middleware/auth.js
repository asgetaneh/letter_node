// middleware/auth.js (Mongoose version)
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer '))
    return res.status(401).json({ error: 'Not authenticated' });

  try {
    const payload = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(payload.userId).populate('roles');
    if (!user) return res.status(401).json({ error: 'User no longer exists' });

    const permissions = [
      ...new Set(user.roles.flatMap(r => r.permissions || [])),
    ];

    req.user = {
      id: user._id,
      email: user.email,
      roles: user.roles.map(r => r.name),
      permissions,
    };
    next();
  } catch(err) {
    console.error('❌ JWT VERIFY FAILED:', err.message); // <-- ADD THIS
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

exports.authorize = (...required) => (req, res, next) => {
  const ok = required.every(p => req.user.permissions.includes(p));
  if (!ok) return res.status(403).json({ error: 'Forbidden' });
  next();
};