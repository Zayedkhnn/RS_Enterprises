const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ─── USER ───
const UserSchema = new mongoose.Schema({
  fullName:     { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  phone:        { type: String },
  password:     { type: String, required: true, minlength: 8 },
  profileImage: { type: String, default: '' },
  address:      { type: String, default: '' },
  role:         { type: String, enum: ['user', 'admin'], default: 'user' },
  savedProjects:{ type: [mongoose.Schema.Types.ObjectId], ref: 'Project', default: [] },
  resetToken:   { type: String },
  resetExpiry:  { type: Date },
}, { timestamps: true });

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

UserSchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password);
};

// ─── PROJECT ───
const ProjectSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  category:    { type: String, enum: ['residential','commercial','infrastructure','bridge','industrial','government'], required: true },
  location:    { type: String, required: true },
  budget:      { type: String },
  startDate:   { type: Date },
  completionDate: { type: Date },
  status:      { type: String, enum: ['Planning','In Progress','Completed','On Hold'], default: 'Planning' },
  description: { type: String },
  client:      { type: String },
  images:      [{ url: String, caption: String }],
  featured:    { type: Boolean, default: false },
  area:        { type: String },
  tags:        [String],
}, { timestamps: true });

// ─── SERVICE ───
const ServiceSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  slug:        { type: String, unique: true },
  description: { type: String },
  overview:    { type: String },
  benefits:    [String],
  process:     [{ step: Number, title: String, description: String }],
  icon:        { type: String },
  image:       { type: String },
  gallery:     [String],
  isActive:    { type: Boolean, default: true },
  order:       { type: Number, default: 0 },
}, { timestamps: true });

// ─── CONTACT MESSAGE ───
const ContactSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true },
  phone:    { type: String },
  service:  { type: String },
  location: { type: String },
  message:  { type: String, required: true },
  status:   { type: String, enum: ['New','In Review','Responded','Closed'], default: 'New' },
  notes:    { type: String },
}, { timestamps: true });

// ─── JOB ───
const JobSchema = new mongoose.Schema({
  title:      { type: String, required: true },
  department: { type: String },
  location:   { type: String, required: true },
  type:       { type: String, enum: ['Full Time','Part Time','Contract','Internship'], default: 'Full Time' },
  experience: { type: String },
  salary:     { type: String },
  description:{ type: String },
  requirements:[String],
  benefits:   [String],
  isActive:   { type: Boolean, default: true },
  deadline:   { type: Date },
}, { timestamps: true });

// ─── JOB APPLICATION ───
const ApplicationSchema = new mongoose.Schema({
  job:       { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  jobTitle:  { type: String },
  name:      { type: String, required: true },
  email:     { type: String, required: true },
  phone:     { type: String, required: true },
  experience:{ type: String },
  location:  { type: String },
  resumeUrl: { type: String },
  coverNote: { type: String },
  status:    { type: String, enum: ['Received','Shortlisted','Rejected','Hired'], default: 'Received' },
}, { timestamps: true });

// ─── GALLERY ───
const GallerySchema = new mongoose.Schema({
  title:    { type: String, required: true },
  category: { type: String, enum: ['residential','commercial','roads','bridges','industrial'], required: true },
  imageUrl: { type: String, required: true },
  caption:  { type: String },
  featured: { type: Boolean, default: false },
  order:    { type: Number, default: 0 },
}, { timestamps: true });

// ─── TESTIMONIAL ───
const TestimonialSchema = new mongoose.Schema({
  clientName:  { type: String, required: true },
  company:     { type: String },
  role:        { type: String },
  message:     { type: String, required: true },
  rating:      { type: Number, min: 1, max: 5, default: 5 },
  project:     { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  avatarColor: { type: String, default: '#E85D04' },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

module.exports = {
  User:        mongoose.model('User', UserSchema),
  Project:     mongoose.model('Project', ProjectSchema),
  Service:     mongoose.model('Service', ServiceSchema),
  Contact:     mongoose.model('Contact', ContactSchema),
  Job:         mongoose.model('Job', JobSchema),
  Application: mongoose.model('Application', ApplicationSchema),
  Gallery:     mongoose.model('Gallery', GallerySchema),
  Testimonial: mongoose.model('Testimonial', TestimonialSchema),
};
