const Office = require('../models/Office');

exports.listOffices = async (req, res, next) => {
  try {
    const offices = await Office.find()
      .populate('parent', 'name')
      .populate('director manager staff', 'fullName email')
      .populate('child_office_id', 'name code') // Populate the child array
      .lean();
    res.json(offices);
  } catch (err) { next(err); }
};

exports.createOffice = async (req, res, next) => {
  try {
    const { parent, ...rest } = req.body;
    
    // Create the office
    const office = new Office({ ...rest, parent: parent || null });
    await office.save();

    // If it has a parent, update the parent's child_office_id array
    if (parent) {
      await Office.findByIdAndUpdate(parent, { $push: { child_office_id: office._id } });
      
      // Note: For a deep hierarchy (sub-sub-child), you would technically need 
      // to push this ID to all ancestors. For now, we push to the direct parent.
    }

    res.status(201).json(office);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Office name or code must be unique' });
    next(err);
  }
};

exports.updateOffice = async (req, res, next) => {
  try {
    const { name, code, description, manager, director, staff } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (code) updateData.code = code;
    if (description !== undefined) updateData.description = description;
    if (manager !== undefined) updateData.manager = manager;
    if (director !== undefined) updateData.director = director;
    if (staff !== undefined) updateData.staff = staff;

    const office = await Office.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('director manager staff', 'fullName email');
      
    res.json(office);
  } catch (err) { next(err); }
};

exports.deleteOffice = async (req, res, next) => {
  try {
    const office = await Office.findById(req.params.id);
    if (!office) return res.status(404).json({ error: 'Office not found' });

    // Remove this office from its parent's child_office_id array
    if (office.parent) {
      await Office.findByIdAndUpdate(office.parent, { $pull: { child_office_id: office._id } });
    }
    
    // Optional: Handle what happens to child offices. 
    // For safety, let's block deletion if it has children.
    if (office.child_office_id.length > 0) {
      return res.status(400).json({ error: 'Cannot delete an office that has child offices.' });
    }

    await Office.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
};