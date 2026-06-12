# RS Enterprises — Complete Setup, Connection & Deployment Guide

## What You Have

| File | Purpose |
|------|---------|
| `rs-enterprises.html` | Complete frontend — works standalone offline + live with backend |
| `backend/server.js` | Express API server |
| `backend/models/index.js` | All MongoDB models (User, Project, Service, Contact, Job, Application, Gallery, Testimonial) |
| `backend/routes/` | All API routes |
| `backend/middleware/auth.js` | JWT protect + adminOnly |
| `backend/middleware/upload.js` | Multer file uploads |
| `backend/scripts/seed.js` | Seeds database with sample data |
| `frontend/src/api.js` | Frontend API service layer (for React upgrade) |

---

## PART 1 — Run the Frontend Standalone (No Backend Needed)

The HTML file works **immediately** without any backend.
Just open `rs-enterprises.html` in your browser.

- All pages, navigation, modals, admin panel work in demo mode
- Admin login: `admin@rsenterprises.com` / `Admin@123`
- Contact form, job applications show toast notifications
- Projects and gallery use built-in sample data

**To deploy as a standalone static site (no backend):**
1. Upload `rs-enterprises.html` to any host (GitHub Pages, Netlify, Vercel)
2. Done — fully functional marketing website

---

## PART 2 — Connect to MongoDB Backend

### Step 1 — Prerequisites

```bash
# Install these if you don't have them:
node --version     # Need v18+
npm --version      # Need v8+
mongod --version   # OR use MongoDB Atlas (cloud, recommended)
```

### Step 2 — Install Backend Dependencies

```bash
cd backend
npm install
```

This installs: express, mongoose, cors, bcryptjs, jsonwebtoken, multer, nodemailer, dotenv

### Step 3 — Configure Environment Variables

```bash
# Copy the template
cp .env.example .env

# Edit .env with your values:
nano .env   # or open in VS Code
```

**For Local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/rsenterprises
```

**For MongoDB Atlas (recommended for production):**
1. Go to https://cloud.mongodb.com
2. Create free cluster → Connect → Drivers → Copy connection string
3. Replace in .env:
```env
MONGODB_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/rsenterprises
```

**JWT Secret — CHANGE THIS:**
```env
JWT_SECRET=your_own_random_string_minimum_32_characters_long
```

### Step 4 — Seed the Database

```bash
cd backend
node scripts/seed.js
```

Output:
```
✅ Admin created — admin@rsenterprises.com / Admin@123
✅ 6 sample projects created
✅ 8 services created
✅ 6 job openings created
✅ 3 testimonials created
🎉 Database seeded successfully!
```

### Step 5 — Start the Backend Server

```bash
# Development (auto-restarts on changes):
npm run dev

# Production:
npm start
```

Server runs at: `http://localhost:5000`

Test it: open `http://localhost:5000/api/health` — should show `{"status":"ok"}`

### Step 6 — Connect Frontend to Backend

Open `rs-enterprises.html` in a text editor.
Find this line near the bottom of the `<script>` section:

```javascript
const RS_API_URL = 'http://localhost:5000/api';   // ← CHANGE FOR PRODUCTION
```

**For local development:** leave it as `http://localhost:5000/api`

**For production (after deploying backend):** change to your Render URL:
```javascript
const RS_API_URL = 'https://rs-enterprises-api.onrender.com/api';
```

Now open `rs-enterprises.html` in a browser. It will:
- Load real projects from MongoDB
- Save contact form submissions to database
- Authenticate users with real JWT tokens
- Upload files (resumes, gallery images) to the server
- Show real admin stats (users, inquiries, applications)

---

## PART 3 — API Endpoints Reference

### Auth
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login, returns JWT | No |
| GET | `/api/auth/me` | Get current user profile | Yes |
| PUT | `/api/auth/profile` | Update profile | Yes |
| PUT | `/api/auth/change-password` | Change password | Yes |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | Get all (filter: ?category=residential&search=xxx&page=1) |
| GET | `/api/projects/featured` | Featured projects only |
| GET | `/api/projects/:id` | Single project |
| POST | `/api/projects` | Create project (**Admin only**) |
| PUT | `/api/projects/:id` | Update project (**Admin only**) |
| DELETE | `/api/projects/:id` | Delete project (**Admin only**) |

### Contact
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/contact` | Submit inquiry (public) |
| GET | `/api/contact` | List all inquiries (**Admin only**) |
| PUT | `/api/contact/:id/status` | Update status (**Admin only**) |

### Careers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/careers/jobs` | List active jobs (public) |
| POST | `/api/careers/apply` | Submit application with resume upload |
| POST | `/api/careers/jobs` | Create job (**Admin only**) |
| GET | `/api/careers/applications` | View applications (**Admin only**) |

### Gallery
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/gallery` | Get all (?category=bridges) |
| POST | `/api/gallery` | Upload image (**Admin only**, multipart) |
| DELETE | `/api/gallery/:id` | Delete image (**Admin only**) |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard analytics |
| GET | `/api/admin/users` | All users list |
| DELETE | `/api/admin/users/:id` | Delete user |

**Authentication:** Send JWT in header: `Authorization: Bearer YOUR_TOKEN`

---

## PART 4 — How Each Feature Connects

### Login / Register Flow
```
User clicks "Login"
  → openModal('login') shows modal
  → handleLogin() calls POST /api/auth/login
  → Backend checks bcrypt password hash
  → Returns JWT token
  → Token stored in localStorage as 'rs_token'
  → updateNavForAuth() changes nav to show username + logout
  → Admin role → openAdminPanel() called automatically
```

### Contact Form Flow
```
User fills contact form
  → submitContactForm() validates inputs
  → Calls POST /api/contact with form data
  → Backend saves to MongoDB Contact collection
  → Admin sees it in /api/admin → inquiries table
  → Toast notification shown to user
```

### File Upload (Resume) Flow
```
User selects resume in job application
  → submitJobApplication() builds FormData
  → Calls POST /api/careers/apply (multipart/form-data)
  → Multer saves file to backend/uploads/resumes/
  → File path saved in Application document in MongoDB
  → Admin can see download link in /api/careers/applications
```

### Gallery Upload Flow (Admin)
```
Admin opens Gallery in Admin Panel
  → Clicks "Upload Images"
  → Selects image file
  → Frontend calls POST /api/gallery (multipart)
  → Multer saves to backend/uploads/gallery/
  → Gallery record saved in MongoDB
  → Public gallery page fetches from GET /api/gallery
```

### Admin Panel Stats Flow
```
openAdminPanel() is called
  → loadAdminStats() fires
  → GET /api/admin/stats (requires admin JWT)
  → Returns counts: users, projects, inquiries, applications
  → Numbers update in the 4 stat cards on dashboard
```

---

## PART 5 — Deploy to Production

### A) Deploy Frontend (Vercel — Free)

1. Go to https://vercel.com → Sign up with GitHub
2. Click "Add New Project" → "Import Git Repository"
   OR use "Deploy without Git" and drag-drop your `rs-enterprises.html`
3. Before deploying, update this line in your HTML:
   ```javascript
   const RS_API_URL = 'https://YOUR-BACKEND.onrender.com/api';
   ```
4. Deploy → You get a URL like `https://rs-enterprises.vercel.app`

**Alternative: Netlify**
1. Go to https://netlify.com → New site from drag-and-drop
2. Drop your `rs-enterprises.html` file
3. Done in 30 seconds

### B) Deploy Backend (Render — Free)

1. Push backend folder to GitHub:
   ```bash
   cd backend
   git init
   git add .
   git commit -m "RS Enterprises backend"
   git remote add origin https://github.com/YOUR_USERNAME/rs-backend.git
   git push -u origin main
   ```

2. Go to https://render.com → New → Web Service
3. Connect your GitHub repo
4. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Environment:** Node

5. Add Environment Variables in Render dashboard:
   ```
   MONGODB_URI = mongodb+srv://... (your Atlas URI)
   JWT_SECRET  = your_random_secret_32_chars
   CLIENT_URL  = https://your-frontend.vercel.app
   NODE_ENV    = production
   ```

6. Click Deploy → Get URL like `https://rs-enterprises-api.onrender.com`

7. Test: `https://rs-enterprises-api.onrender.com/api/health`

8. Seed production database:
   ```bash
   # Update your local .env with production MONGODB_URI, then:
   node scripts/seed.js
   ```

### C) Deploy Database (MongoDB Atlas — Free 512MB)

1. Go to https://cloud.mongodb.com
2. Create free M0 cluster (512MB, forever free)
3. Database Access → Add database user (username + password)
4. Network Access → Add IP: `0.0.0.0/0` (allow all — fine for development)
5. Clusters → Connect → Drivers → Copy URI
6. Paste into `MONGODB_URI` in both local `.env` and Render environment vars

---

## PART 6 — Email Notifications (Optional)

To send email when contact form is submitted:

### Step 1 — Get Gmail App Password
1. Gmail → My Account → Security → 2-Step Verification → App passwords
2. Generate password for "Mail"
3. Copy the 16-character password

### Step 2 — Add to .env
```env
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop   (your app password, no spaces)
```

### Step 3 — Add to Contact Route
In `backend/routes/contact.js`, after `Contact.create(...)`:

```javascript
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com', port: 587, secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

await transporter.sendMail({
  from: `"RS Enterprises" <${process.env.EMAIL_USER}>`,
  to: 'info@rsenterprises.co.in',
  subject: `New Inquiry from ${name} — ${service || 'General'}`,
  html: `<h2>New Contact Inquiry</h2>
         <p><b>Name:</b> ${name}</p>
         <p><b>Email:</b> ${email}</p>
         <p><b>Phone:</b> ${phone}</p>
         <p><b>Service:</b> ${service}</p>
         <p><b>Message:</b> ${message}</p>`
});
```

---

## PART 7 — Common Issues & Fixes

| Problem | Fix |
|---------|-----|
| `CORS error` in browser | Check `CLIENT_URL` in `.env` matches your frontend URL exactly |
| `MongoDB connection failed` | Check your IP is whitelisted in Atlas Network Access |
| `JWT malformed` | Clear localStorage in browser DevTools → Application tab |
| `Multer: unexpected field` | Make sure form field name matches Multer field name (`image`, `resume`) |
| Admin panel blank stats | Open browser console → check if `/api/admin/stats` returns 401 → re-login |
| Images not showing after upload | Check `backend/uploads/` folder exists; add `app.use('/uploads', express.static('uploads'))` in server.js |
| Render deployment fails | Check Node version in Render = 18; add `"engines": {"node": "18.x"}` to package.json |

---

## Quick Reference — Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@rsenterprises.com | Admin@123 |
| Test User | (register any) | (min 8 chars) |

---

## Folder Structure

```
rs-enterprises/
├── rs-enterprises.html          ← Complete frontend
├── frontend/
│   └── src/
│       └── api.js               ← API service (for React upgrade)
└── backend/
    ├── server.js                ← Main Express app
    ├── package.json
    ├── .env.example             ← Copy to .env
    ├── models/
    │   └── index.js             ← All MongoDB models
    ├── routes/
    │   ├── auth.js
    │   ├── projects.js
    │   ├── services.js
    │   ├── contact.js
    │   ├── careers.js
    │   ├── gallery.js
    │   ├── testimonials.js
    │   └── admin.js
    ├── middleware/
    │   ├── auth.js              ← JWT middleware
    │   └── upload.js            ← Multer middleware
    ├── scripts/
    │   └── seed.js              ← Database seeder
    └── uploads/                 ← Created automatically
        ├── images/
        ├── gallery/
        └── resumes/
```
