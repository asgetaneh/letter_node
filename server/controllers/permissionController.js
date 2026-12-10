const Permission = require('../models/Permission');

exports.listPermissions = async (req, res, next) => {
  try {
    // If you don't have a Permission collection yet, this will return []
    const permissions = await Permission.find().sort({ code: 1 });
    res.json(permissions);
  } catch (err) { next(err); }
};

exports.createPermission = async (req, res, next) => {
  try {
    const perm = await Permission.create(req.body);
    res.status(201).json(perm);
  } catch (err) { next(err); }
};

exports.deletePermission = async (req, res, next) => {
  try {
    await Permission.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
};