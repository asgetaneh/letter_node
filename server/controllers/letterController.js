const Letter = require('../models/Letter');
const LetterHistory = require('../models/LetterHistory');
const Office = require('../models/Office');

exports.createLetter = async (req, res, next) => {
  try {
    const { templateId, referenceNo, title, letterDate, data, targetOfficeId } = req.body;
    
    // 1. Create the Letter
    const letter = await Letter.create({
      templateId,
      referenceNo,
      title,
      letterDate,
      data,
      sender: req.user.id,
      senderOffice: req.user.officeId, // Assuming user has an assigned office
      currentOffice: targetOfficeId,
      status: 'In Transit'
    });

    // 2. Log the History
    await LetterHistory.create({
      letterId: letter._id,
      action: 'Sent',
      fromUser: req.user.id,
      fromOffice: req.user.officeId,
      toOffice: targetOfficeId,
      comments: 'Letter dispatched from origin office.'
    });

    res.status(201).json(letter);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'Reference Number must be unique' });
    next(err);
  }
};

// Advanced Search Endpoint
exports.searchLetters = async (req, res, next) => {
  try {
    const { ref, title, status, officeId, startDate, endDate } = req.query;
    let query = {};

    if (ref) query.referenceNo = { $regex: ref, $options: 'i' };
    if (title) query.title = { $regex: title, $options: 'i' };
    if (status) query.status = status;
    if (officeId) query.currentOffice = officeId;
    
    if (startDate || endDate) {
      query.letterDate = {};
      if (startDate) query.letterDate.$gte = new Date(startDate);
      if (endDate) query.letterDate.$lte = new Date(endDate);
    }

    const letters = await Letter.find(query)
      .populate('templateId', 'name')
      .populate('sender', 'fullName')
      .populate('senderOffice', 'name')
      .populate('currentOffice', 'name')
      .sort({ createdAt: -1 });

    res.json(letters);
  } catch (err) { next(err); }
};

// Get Single Letter + Full History
exports.getLetterDetails = async (req, res, next) => {
  try {
    const letter = await Letter.findById(req.params.id)
      .populate('templateId')
      .populate('sender senderOffice currentOffice', 'name fullName email');
      
    const history = await LetterHistory.find({ letterId: letter._id })
      .populate('fromOffice toOffice fromUser toUser', 'name fullName')
      .sort({ timestamp: 1 }); // Chronological order

    res.json({ letter, history });
  } catch (err) { next(err); }
};