const mongoose = require('mongoose');

const letterHistorySchema = new mongoose.Schema({
  letterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Letter', required: true },
  action: { type: String, enum: ['Created', 'Sent', 'Received', 'Processed'], required: true },
  fromOffice: { type: mongoose.Schema.Types.ObjectId, ref: 'Office' },
  toOffice: { type: mongoose.Schema.Types.ObjectId, ref: 'Office' },
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  comments: { type: String },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LetterHistory', letterHistorySchema);