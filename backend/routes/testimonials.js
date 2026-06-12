// ─── testimonials.js ───
const { Router } = require('express');
const { Testimonial } = require('../models');
const { protect, adminOnly } = require('../middleware/auth');
const router = Router();

router.get('/', async (req, res) => {
  const testimonials = await Testimonial.find({ isActive: true }).sort({ createdAt: -1 });
  res.json({ success: true, testimonials });
});

router.post('/', protect, adminOnly, async (req, res) => {
  const t = await Testimonial.create(req.body);
  res.status(201).json({ success: true, testimonial: t });
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  const t = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, testimonial: t });
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Testimonial.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Testimonial deleted' });
});

module.exports = router;
