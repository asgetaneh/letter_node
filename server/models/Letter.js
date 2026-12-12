const mongoose = require('mongoose');

const letterSchema = new mongoose.Schema({
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'LetterTemplate', required: true },
  
  // Searchable Metadata
  referenceNo: { type: String, required: true, unique: true },
  title: { type: String, required: true }, // e.g., "Annual Leave Request - John Doe"
  letterDate: { type: Date, required: true },
  
  // The Dynamic Form Data (what was filled in the template fields)
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  
  // Routing & Status
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderOffice: { type: mongoose.Schema.Types.ObjectId, ref: 'Office', required: true },
  
  currentOffice: { type: mongoose.Schema.Types.ObjectId, ref: 'Office', required: true }, // Where is it right now?
  currentUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Who has it right now?
  
  status: { type: String, enum: ['Draft', 'In Transit', 'Processing', 'Completed', 'Rejected'], default: 'In Transit' }
}, { timestamps: true });

module.exports = mongoose.model('Letter', letterSchema);