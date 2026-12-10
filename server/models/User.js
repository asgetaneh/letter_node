const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true }, // stores the bcrypt hash
  fullName: { type: String },
  isActive: { type: Boolean, default: true },
  
  // 👇 THIS IS THE MISSING PIECE 👇
  roles: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Role' 
  }]
  
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);