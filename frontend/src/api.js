/**
 * RS Enterprises — Frontend API Service
 * Drop this file in your project as: frontend/src/api.js
 * Then import it in your HTML or React components.
 *
 * Usage (in HTML <script> or React):
 *   const projects = await API.projects.getAll({ category: 'residential' });
 *   const token   = await API.auth.login('email', 'password');
 */

const BASE_URL = window.RS_API_URL || 'http://localhost:5000/api';

// ─── HELPERS ───────────────────────────────────────────────
function getToken() { return localStorage.getItem('rs_token'); }
function setToken(t) { localStorage.setItem('rs_token', t); }
function clearToken()  { localStorage.removeItem('rs_token'); localStorage.removeItem('rs_user'); }

async function request(method, path, body, isFormData = false) {
  const headers = {};
  if (!isFormData) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: isFormData ? body : (body ? JSON.stringify(body) : undefined),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

const get  = (path)        => request('GET',    path);
const post = (path, body, fd) => request('POST',   path, body, fd);
const put  = (path, body)  => request('PUT',    path, body);
const del  = (path)        => request('DELETE', path);

// ─── API NAMESPACES ─────────────────────────────────────────
const API = {

  // ── AUTH ──
  auth: {
    register: (data) => post('/auth/register', data),
    login: async (email, password) => {
      const res = await post('/auth/login', { email, password });
      if (res.success) {
        setToken(res.token);
        localStorage.setItem('rs_user', JSON.stringify(res.user));
      }
      return res;
    },
    me:             () => get('/auth/me'),
    updateProfile:  (data) => put('/auth/profile', data),
    changePassword: (data) => put('/auth/change-password', data),
    logout: () => { clearToken(); },
    getUser: () => {
      try { return JSON.parse(localStorage.getItem('rs_user')); } catch { return null; }
    },
    isLoggedIn: () => !!getToken(),
    isAdmin: () => {
      const u = API.auth.getUser();
      return u?.role === 'admin';
    },
  },

  // ── PROJECTS ──
  projects: {
    getAll: ({ category, status, search, page, limit } = {}) => {
      const q = new URLSearchParams();
      if (category && category !== 'all') q.set('category', category);
      if (status)  q.set('status', status);
      if (search)  q.set('search', search);
      if (page)    q.set('page', page);
      if (limit)   q.set('limit', limit);
      return get(`/projects?${q.toString()}`);
    },
    getFeatured: () => get('/projects/featured'),
    getById:     (id) => get(`/projects/${id}`),
    create: (formData) => post('/projects', formData, true),
    update: (id, data) => put(`/projects/${id}`, data),
    delete: (id)       => del(`/projects/${id}`),
  },

  // ── SERVICES ──
  services: {
    getAll:    () => get('/services'),
    getBySlug: (slug) => get(`/services/${slug}`),
    create: (data) => post('/services', data),
    update: (id, data) => put(`/services/${id}`, data),
    delete: (id) => del(`/services/${id}`),
  },

  // ── CONTACT ──
  contact: {
    submit: (data) => post('/contact', data),
    getAll: () => get('/contact'),                          // admin only
    updateStatus: (id, status, notes) => put(`/contact/${id}/status`, { status, notes }),
  },

  // ── CAREERS ──
  careers: {
    getJobs:  () => get('/careers/jobs'),
    apply: (formData) => post('/careers/apply', formData, true),
    // Admin
    createJob:  (data) => post('/careers/jobs', data),
    updateJob:  (id, data) => put(`/careers/jobs/${id}`, data),
    deleteJob:  (id) => del(`/careers/jobs/${id}`),
    getApplications: () => get('/careers/applications'),
    updateApplicationStatus: (id, status) => put(`/careers/applications/${id}/status`, { status }),
  },

  // ── GALLERY ──
  gallery: {
    getAll:   (category) => get(`/gallery${category && category !== 'all' ? `?category=${category}` : ''}`),
    upload:   (formData) => post('/gallery', formData, true),
    delete:   (id) => del(`/gallery/${id}`),
  },

  // ── TESTIMONIALS ──
  testimonials: {
    getAll:  () => get('/testimonials'),
    create:  (data) => post('/testimonials', data),
    update:  (id, data) => put(`/testimonials/${id}`, data),
    delete:  (id) => del(`/testimonials/${id}`),
  },

  // ── ADMIN ──
  admin: {
    getStats: () => get('/admin/stats'),
    getUsers: () => get('/admin/users'),
    deleteUser:  (id) => del(`/admin/users/${id}`),
    updateUserRole: (id, role) => put(`/admin/users/${id}/role`, { role }),
    seed: () => post('/admin/seed'),
  },
};

// ─── EXPORT ─────────────────────────────────────────────────
if (typeof module !== 'undefined') module.exports = API;
else window.API = API;
