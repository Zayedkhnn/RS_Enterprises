// ─── projects.js ───
const router = require('express').Router();
const { Project } = require('../models');
const { protect, adminOnly } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');

router.get('/', async (req, res) => {
  try {
    const { category, status, search, page = 1, limit = 9 } = req.query;
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    if (status) filter.status = status;
    if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { location: new RegExp(search, 'i') }];
    const total = await Project.countDocuments(filter);
    const projects = await Project.find(filter).skip((page - 1) * limit).limit(+limit).sort({ createdAt: -1 });
    res.json({ success: true, projects, total, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/featured', async (req, res) => {
  const projects = await Project.find({ featured: true }).limit(6);
  res.json({ success: true, projects });
});

router.get('/:id', async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
  res.json({ success: true, project });
});

router.post('/', protect, adminOnly, uploadImage.array('images', 10), async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.files) data.images = req.files.map(f => ({ url: `/uploads/images/${f.filename}`, caption: '' }));
    const project = await Project.create(data);
    res.status(201).json({ success: true, project });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, project });
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Project.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Project deleted' });
});

module.exports = router;
