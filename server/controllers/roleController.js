const Role = require('../models/Role');

exports.listRoles = async (req, res, next) => {
  try {
    const roles = await Role.find().sort({ name: 1 });
    res.json(roles);
  } catch (err) { next(err); }
};

exports.createRole = async (req, res, next) => {
  try {
    const { name, permissions } = req.body;
    const role = await Role.create({ name, permissions });
    res.status(201).json(role);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Role already exists' });
    next(err);
  }
};

exports.updateRole = async (req, res, next) => {
  try {
    const role = await Role.findByIdAndUpdate(
      req.params.id, 
      { permissions: req.body.permissions }, 
      { new: true }
    );
    res.json(role);
  } catch (err) { next(err); }
};

exports.deleteRole = async (req, res, next) => {
  try {
    await Role.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
};