require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const { User, Project, Service, Job, Testimonial, Gallery } = require('../models');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rsenterprises');
  console.log('Connected. Seeding...');

  // Clear existing
  await Promise.all([User.deleteMany(), Project.deleteMany(), Service.deleteMany(), Job.deleteMany(), Testimonial.deleteMany(), Gallery.deleteMany()]);

  // Admin user
  await User.create({ fullName: 'RS Enterprises Admin', email: 'admin@rsenterprises.com', password: 'Admin@123', role: 'admin', phone: '+91 98765 43210' });
  console.log('✅ Admin created — admin@rsenterprises.com / Admin@123');

  // Sample projects
  await Project.insertMany([
    { name: 'Greenview Heights Apartments', category: 'residential', location: 'Jaipur, Rajasthan', budget: '₹48 Cr', startDate: new Date('2022-03-01'), completionDate: new Date('2023-11-01'), status: 'Completed', description: '120-unit luxury residential complex. G+12 floors with solar panels, rainwater harvesting, and full RERA compliance.', featured: true },
    { name: 'NH-48 Expressway Widening', category: 'infrastructure', location: 'Delhi–Mumbai Corridor', budget: '₹340 Cr', startDate: new Date('2023-06-01'), status: 'In Progress', description: '32 km 6-lane expressway widening project under NHAI contract, including 4 flyovers and 8 underpasses.', featured: true },
    { name: 'Chambal River Cable Bridge', category: 'bridge', location: 'Kota, Rajasthan', budget: '₹156 Cr', startDate: new Date('2020-01-01'), completionDate: new Date('2022-08-01'), status: 'Completed', description: '840-meter cable-stayed bridge connecting Kota and Baran districts.', featured: true },
    { name: 'Sunrise Commercial Complex', category: 'commercial', location: 'Mumbai, Maharashtra', budget: '₹92 Cr', startDate: new Date('2022-09-01'), completionDate: new Date('2023-12-01'), status: 'Completed', description: '8-floor premium commercial complex with IT park, retail podium, and 400-car basement parking.' },
    { name: 'Bharat Auto Industrial Plant', category: 'industrial', location: 'Pune, Maharashtra', budget: '₹220 Cr', startDate: new Date('2023-01-01'), completionDate: new Date('2024-04-01'), status: 'Completed', description: '180,000 sqm automobile manufacturing plant with precision-engineered heavy structural framework.' },
    { name: 'Jaipur Smart City Roads', category: 'infrastructure', location: 'Jaipur, Rajasthan', budget: '₹75 Cr', startDate: new Date('2022-06-01'), completionDate: new Date('2023-09-01'), status: 'Completed', description: '78 km integrated urban road network under Smart Cities Mission including drainage and street lighting.' },
  ]);
  console.log('✅ 6 sample projects created');

  // Services
  await Service.insertMany([
    { title: 'Building Construction', slug: 'building-construction', description: 'Complete building solutions from RCC structures to turnkey delivery.', isActive: true, order: 1 },
    { title: 'Road Construction', slug: 'road-construction', description: 'National & state highways, urban roads built to NHAI standards.', isActive: true, order: 2 },
    { title: 'Bridge Construction', slug: 'bridge-construction', description: 'Cable-stayed, arch, box-girder bridges engineered for longevity.', isActive: true, order: 3 },
    { title: 'Residential Projects', slug: 'residential', description: 'Villas, apartments, housing societies with modern amenities.', isActive: true, order: 4 },
    { title: 'Commercial Projects', slug: 'commercial', description: 'Shopping malls, IT parks, hotels and office complexes.', isActive: true, order: 5 },
    { title: 'Industrial Construction', slug: 'industrial', description: 'Factories, warehouses, power plants with heavy structural expertise.', isActive: true, order: 6 },
    { title: 'Renovation & Maintenance', slug: 'renovation', description: 'Structural repairs, waterproofing, facade upgrades.', isActive: true, order: 7 },
    { title: 'Government Contracts', slug: 'government', description: 'PWD, NHAI, PMAY, Smart Cities Mission registered contractor.', isActive: true, order: 8 },
  ]);
  console.log('✅ 8 services created');

  // Jobs
  await Job.insertMany([
    { title: 'Senior Civil Engineer', department: 'Engineering', location: 'Jaipur, Rajasthan', type: 'Full Time', experience: '5–10 years', salary: '₹12–18 LPA', description: 'Lead civil engineering design and supervision for residential and commercial projects.', isActive: true },
    { title: 'Project Manager', department: 'Management', location: 'Delhi / Mumbai', type: 'Full Time', experience: '8–15 years', salary: '₹18–28 LPA', description: 'End-to-end project management for large infrastructure and building projects.', isActive: true },
    { title: 'Structural Design Engineer', department: 'Engineering', location: 'Jaipur / Delhi', type: 'Full Time', experience: '3–8 years', salary: '₹8–15 LPA', description: 'Structural analysis and design using STAAD Pro / ETABS for multi-storey buildings and bridges.', isActive: true },
    { title: 'Site Supervisor', department: 'Site Operations', location: 'Multiple Locations', type: 'Full Time', experience: '2–5 years', salary: '₹4–7 LPA', description: 'Day-to-day supervision of construction site activities and quality control.', isActive: true },
    { title: 'AutoCAD / BIM Draftsman', department: 'Design', location: 'Jaipur', type: 'Contract', experience: '1–4 years', salary: '₹3–6 LPA', description: 'Prepare construction drawings using AutoCAD and Revit BIM software.', isActive: true },
    { title: 'QA/QC Engineer', department: 'Quality', location: 'Pan India', type: 'Full Time', experience: '4–8 years', salary: '₹8–14 LPA', description: 'Implement quality management systems and ensure compliance with IS codes.', isActive: true },
  ]);
  console.log('✅ 6 job openings created');

  // Testimonials
  await Testimonial.insertMany([
    { clientName: 'Rajesh Kumar', company: 'Kumar Realtors', role: 'CEO', message: 'RS Enterprises completed our 200-unit residential complex 3 months ahead of schedule without compromising quality. Their project management and engineering teams are truly world-class.', rating: 5, avatarColor: '#E85D04', isActive: true },
    { clientName: 'Suresh Patel', company: 'State PWD', role: 'Director', message: 'The highway project was executed flawlessly. RS Enterprises maintained all safety standards and delivered a road that has already received commendations from the state PWD department.', rating: 5, avatarColor: '#334155', isActive: true },
    { clientName: 'Anita Sharma', company: 'Bharat Industries', role: 'Operations Head', message: 'Our industrial facility was built with precision engineering. RS Enterprises understood our specific requirements and delivered a world-class manufacturing plant on budget.', rating: 5, avatarColor: '#16A34A', isActive: true },
  ]);
  console.log('✅ 3 testimonials created');

  console.log('\n🎉 Database seeded successfully!');
  console.log('Admin login: admin@rsenterprises.com / Admin@123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
