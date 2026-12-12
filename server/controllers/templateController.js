const LetterTemplate = require('../models/LetterTemplate');

exports.listTemplates = async (req, res, next) => {
  try {
    const templates = await LetterTemplate.find().sort({ createdAt: -1 });
    res.json(templates);
  } catch (err) { next(err); }
};

exports.getTemplate = async (req, res, next) => {
  try {
    const template = await LetterTemplate.findById(req.params.id);
    if (!template) return res.status(404).json({ error: 'Template not found' });
    res.json(template);
  } catch (err) { next(err); }
};

exports.createTemplate = async (req, res, next) => {
  try {
    const template = await LetterTemplate.create(req.body);
    res.status(201).json(template);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Template name already exists' });
    next(err);
  }
};

exports.updateTemplate = async (req, res, next) => {
  try {
    // findByIdAndUpdate replaces the old fields with the new ones
    const template = await LetterTemplate.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true } // Returns the updated document
    );
    if (!template) return res.status(404).json({ error: 'Template not found' });
    res.json(template);
  } catch (err) { next(err); }
};

exports.deleteTemplate = async (req, res, next) => {
  try {
    await LetterTemplate.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
};