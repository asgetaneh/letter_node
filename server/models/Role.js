// server/models/Role.js
const mongoose = require('mongoose');
const roleSchema = new mongoose.Schema({
  name: { type: String, unique: true, required: true, lowercase: true },
  description: String,
  permissions: [String], // e.g. ['user.read', 'user.create']
}, { timestamps: true });
module.exports = mongoose.model('Role', roleSchema);