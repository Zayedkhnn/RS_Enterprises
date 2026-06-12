const { Router } = require('express');
const { Service } = require('../models');
const { protect, adminOnly } = require('../middleware/auth');
const router = Router();

router.get('/', async (req, res) => {
  const services = await Service.find({ isActive: true }).sort({ order: 1 });
  res.json({ success: true, services });
});

router.get('/:slug', async (req, res) => {
  const service = await Service.findOne({ slug: req.params.slug });
  if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
  res.json({ success: true, service });
});

router.post('/', protect, adminOnly, async (req, res) => {
  const s = await Service.create(req.body);
  res.status(201).json({ success: true, service: s });
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  const s = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, service: s });
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Service.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Service deleted' });
});

module.exports = router;
