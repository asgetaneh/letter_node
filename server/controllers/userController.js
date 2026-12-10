// server/controllers/userController.js
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Role = require('../models/Role');

exports.createUser = async (req, res, next) => {
  try {
    const { email, password, fullName, roleIds = [] } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: 'Email and password required' });
    if (password.length < 8)
      return res.status(400).json({ error: 'Password must be ≥ 8 chars' });

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(409).json({ error: 'Email already exists' });

    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email: email.toLowerCase().trim(),
      password: hash,
      fullName: fullName || null,
      roles: roleIds,
    });

    res.status(201).json({
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      isActive: user.isActive,
      roleIds: user.roles,
    });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Email already exists' });
    next(err);
  }
};

exports.listUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .populate('roles', 'name')
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    res.json(users.map(u => ({
      id: u._id,
      email: u.email,
      fullName: u.fullName,
      isActive: u.isActive,
      roles: u.roles || [],
    })));
  } catch (err) { next(err); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { email, fullName, isActive, password } = req.body;

    const update = {};
    if (email) update.email = email.toLowerCase().trim();
    if (fullName !== undefined) update.fullName = fullName;
    if (isActive !== undefined) update.isActive = isActive;
    if (password) {
      if (password.length < 8)
        return res.status(400).json({ error: 'Password must be ≥ 8 chars' });
      update.password = await bcrypt.hash(password, 12);
    }

    const user = await User.findByIdAndUpdate(id, update, { new: true })
      .select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({ id: user._id, email: user.email, fullName: user.fullName, isActive: user.isActive });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Email taken' });
    next(err);
  }
};

exports.assignRoles = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { roleIds } = req.body;
    if (!Array.isArray(roleIds))
      return res.status(400).json({ error: 'roleIds must be an array' });

    const user = await User.findByIdAndUpdate(id, { roles: roleIds }, { new: true })
      .populate('roles', 'name');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({ message: 'Roles updated', userId: user._id, roleIds });
  } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (String(id) === String(req.user.id))
      return res.status(400).json({ error: 'Cannot delete your own account' });

    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.status(204).end();
  } catch (err) { next(err); }
};

// GET /api/users/:id
exports.getUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).populate('roles', 'name').select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      isActive: user.isActive,
      roles: user.roles || [],
    });
  } catch (err) { next(err); }
};

// DELETE /api/users/:id/roles/:roleId
exports.removeRole = async (req, res, next) => {
  try {
    const { id, roleId } = req.params;
    const user = await User.findByIdAndUpdate(
      id,
      { $pull: { roles: roleId } },
      { new: true }
    ).populate('roles', 'name');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({ message: 'Role removed', userId: user._id, roles: user.roles });
  } catch (err) { next(err); }
};