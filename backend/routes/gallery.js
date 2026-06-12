const { Router } = require('express');
const { Gallery } = require('../models');
const { protect, adminOnly } = require('../middleware/auth');
const { uploadGallery } = require('../middleware/upload');
const router = Router();

router.get('/', async (req, res) => {
  const { category } = req.query;
  const filter = category && category !== 'all' ? { category } : {};
  const items = await Gallery.find(filter).sort({ order: 1, createdAt: -1 });
  res.json({ success: true, items });
});

router.post('/', protect, adminOnly, uploadGallery.single('image'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.file) data.imageUrl = `/uploads/gallery/${req.file.filename}`;
    const item = await Gallery.create(data);
    res.status(201).json({ success: true, item });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Gallery.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Image deleted' });
});

module.exports = router;
