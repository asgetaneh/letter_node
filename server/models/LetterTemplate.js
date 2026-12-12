const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema({
  id: { type: String, required: true },
  label: { type: String },
  type: { type: String, enum: ['text', 'textarea', 'date', 'number', 'select', 'model_select', 'image'], default: 'text' },
  required: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  
  // Layout (as you have)
  align: { type: String, enum: ['left', 'center', 'right'], default: 'left' },
  marginTop: { type: Number, default: 10 },
  marginBottom: { type: Number, default: 10 },
  marginLeft: { type: Number, default: 0 },
  width: { type: String, default: '100%' },
  
  // 🔥 NEW: Typography & Styling
  fontFamily: { type: String, default: 'Arial, sans-serif' },
  fontSize: { type: String, default: '12pt' },
  fontWeight: { type: String, enum: ['normal', 'bold'], default: 'normal' },
  fontStyle: { type: String, enum: ['normal', 'italic'], default: 'normal' },
  textDecoration: { type: String, enum: ['none', 'underline'], default: 'none' },
  
  // Dynamic Data
  options: [{ type: String }],
  modelSource: { type: String, enum: ['User', 'Office', null], default: null },
  modelLabelField: { type: String, default: 'name' },

  // Image
  imageUrl: { type: String },
  imageWidth: { type: String, default: '150px' }
}, { _id: false });

const letterTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  fields: [fieldSchema]
}, { timestamps: true });

module.exports = mongoose.model('LetterTemplate', letterTemplateSchema);