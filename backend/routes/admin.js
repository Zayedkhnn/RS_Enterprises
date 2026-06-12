const { Router } = require('express');
const { User, Project, Contact, Application, Gallery, Testimonial } = require('../models');
const { protect, adminOnly } = require('../middleware/auth');

const router = Router();
router.use(protect, adminOnly);

// GET /api/admin/stats — dashboard analytics
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalProjects, totalInquiries, totalApplications, newInquiries, galleryCount] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Project.countDocuments(),
      Contact.countDocuments(),
      Application.countDocuments(),
      Contact.countDocuments({ status: 'New' }),
      Gallery.countDocuments(),
    ]);
    const projectsByCategory = await Project.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const projectsByStatus = await Project.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    res.json({
      success: true,
      stats: { totalUsers, totalProjects, totalInquiries, totalApplications, newInquiries, galleryCount },
      projectsByCategory,
      projectsByStatus,
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET /api/admin/users — list all users
router.get('/users', async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json({ success: true, users });
});

router.delete('/users/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'User deleted' });
});

router.put('/users/:id/role', async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-password');
  res.json({ success: true, user });
});

// Seed default admin
router.post('/seed', async (req, res) => {
  try {
    const exists = await User.findOne({ email: 'admin@rsenterprises.com' });
    if (exists) return res.json({ success: true, message: 'Admin already exists' });
    await User.create({ fullName: 'RS Enterprises Admin', email: 'admin@rsenterprises.com', password: 'Admin@123', role: 'admin', phone: '+91 98765 43210' });
    res.json({ success: true, message: 'Admin seeded successfully' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
