// ─── contact.js ───
const { Router } = require('express');
const { Contact } = require('../models');
const { protect, adminOnly } = require('../middleware/auth');

const contactRouter = Router();

contactRouter.post('/', async (req, res) => {
  try {
    const { name, email, phone, service, location, message } = req.body;
    if (!name || !email || !message) return res.status(400).json({ success: false, message: 'Name, email and message required' });
    const contact = await Contact.create({ name, email, phone, service, location, message });
    res.status(201).json({ success: true, message: 'Inquiry submitted successfully', id: contact._id });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

contactRouter.get('/', protect, adminOnly, async (req, res) => {
  const contacts = await Contact.find().sort({ createdAt: -1 });
  res.json({ success: true, contacts });
});

contactRouter.put('/:id/status', protect, adminOnly, async (req, res) => {
  const contact = await Contact.findByIdAndUpdate(req.params.id, { status: req.body.status, notes: req.body.notes }, { new: true });
  res.json({ success: true, contact });
});

module.exports = contactRouter;
