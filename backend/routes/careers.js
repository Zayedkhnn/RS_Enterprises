const { Router } = require('express');
const { Job, Application } = require('../models');
const { protect, adminOnly } = require('../middleware/auth');
const { uploadResume } = require('../middleware/upload');

const router = Router();

// Public: get active jobs
router.get('/jobs', async (req, res) => {
  const jobs = await Job.find({ isActive: true }).sort({ createdAt: -1 });
  res.json({ success: true, jobs });
});

// Submit application
router.post('/apply', uploadResume.single('resume'), async (req, res) => {
  try {
    const { jobId, jobTitle, name, email, phone, experience, location, coverNote } = req.body;
    if (!name || !email || !phone) return res.status(400).json({ success: false, message: 'Name, email and phone required' });
    const data = { job: jobId, jobTitle, name, email, phone, experience, location, coverNote };
    if (req.file) data.resumeUrl = `/uploads/resumes/${req.file.filename}`;
    const application = await Application.create(data);
    res.status(201).json({ success: true, message: 'Application submitted!', id: application._id });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Admin: manage jobs
router.post('/jobs', protect, adminOnly, async (req, res) => {
  const job = await Job.create(req.body);
  res.status(201).json({ success: true, job });
});

router.put('/jobs/:id', protect, adminOnly, async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, job });
});

router.delete('/jobs/:id', protect, adminOnly, async (req, res) => {
  await Job.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Job removed' });
});

// Admin: view applications
router.get('/applications', protect, adminOnly, async (req, res) => {
  const applications = await Application.find().sort({ createdAt: -1 }).populate('job', 'title');
  res.json({ success: true, applications });
});

router.put('/applications/:id/status', protect, adminOnly, async (req, res) => {
  const app = await Application.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  res.json({ success: true, application: app });
});

module.exports = router;
