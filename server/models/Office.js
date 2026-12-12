const mongoose = require('mongoose');

const officeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true }, // e.g., FIN-001
  description: { type: String },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Office', default: null }, // Null means Top-Level
  child_office_id: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Office' }],
  // The core staff of this office
  director: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  
  staff: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] // Other assigned staff
}, { timestamps: true });

module.exports = mongoose.model('Office', officeSchema);