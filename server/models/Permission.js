const mongoose = require('mongoose');
const permissionSchema = new mongoose.Schema({
  code: { type: String, unique: true, required: true }, // e.g. "user.read"
  description: { type: String }
}, { timestamps: true });
module.exports = mongoose.model('Permission', permissionSchema);