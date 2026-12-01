import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { db } from './db.js';
import { seedDatabase } from './seed.js';
import { requireAdmin, signAdminToken, AuthRequest } from './auth.js';
import { handleAssistantMessage, sendOwnerNotification } from './assistant.js';

seedDatabase();

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT || 3001);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '15mb' }));

const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

const imagesDir = path.resolve(process.cwd(), 'public', 'images');
if (fs.existsSync(imagesDir)) {
  app.use('/images', express.static(imagesDir));
}

function getSettingsMap(): Record<string, string> {
  const rows = db.prepare('SELECT key, value FROM site_settings').all() as { key: string; value: string }[];
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

// ==================== PUBLIC ROUTES ====================

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/public/bootstrap', (_req, res) => {
  const settings = getSettingsMap();
  const classes = db
    .prepare('SELECT * FROM dance_classes WHERE active = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const instructors = db
    .prepare('SELECT * FROM instructors WHERE active = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const batches = db
    .prepare('SELECT * FROM timetable_batches WHERE active = 1 ORDER BY id ASC')
    .all();
  const gallery = db
    .prepare('SELECT * FROM gallery_items ORDER BY sort_order ASC, id ASC')
    .all();
  const testimonials = db
    .prepare('SELECT * FROM testimonials WHERE active = 1 ORDER BY id DESC')
    .all();
  const faqs = db
    .prepare('SELECT * FROM faqs WHERE active = 1 ORDER BY sort_order ASC, id ASC')
    .all();

  res.json({
    settings,
    classes,
    instructors,
    batches,
    gallery,
    testimonials,
    faqs,
  });
});

app.post('/api/public/enquiries', (req, res) => {
  const {
    student_name,
    parent_name = '',
    phone,
    email = '',
    preferred_style,
    age_group,
    preferred_batch = '',
    message = '',
    source = 'Trial Form',
  } = req.body || {};

  if (!student_name?.trim() || !phone?.trim() || !preferred_style?.trim() || !age_group?.trim()) {
    return res.status(400).json({
      error: 'Please fill in Student Name, Phone Number, Preferred Dance Style, and Age Group.',
    });
  }

  const cleanPhone = String(phone).replace(/[^0-9+\-\s()]/g, '').trim();
  if (cleanPhone.length < 7) {
    return res.status(400).json({ error: 'Please enter a valid phone number.' });
  }

  const result = db
    .prepare(
      `INSERT INTO enquiries (student_name, parent_name, phone, email, preferred_style, age_group, preferred_batch, message, source, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`
    )
    .run(
      student_name.trim(),
      String(parent_name).trim(),
      cleanPhone,
      String(email).trim(),
      preferred_style.trim(),
      age_group.trim(),
      String(preferred_batch).trim(),
      String(message).trim(),
      String(source).trim()
    );

  res.status(201).json({
    id: result.lastInsertRowid,
    message: 'Your trial class enquiry has been received! Our studio coordinator will contact you shortly.',
  });

  // Fire-and-forget real owner notification (Telegram Bot if configured)
  sendOwnerNotification({
    student_name: student_name.trim(),
    phone: cleanPhone,
    preferred_style: preferred_style.trim(),
    age_group: age_group.trim(),
    preferred_batch: String(preferred_batch).trim(),
    message: String(message).trim(),
    source: String(source).trim(),
  }).catch(() => {});
});

app.post('/api/public/assistant', async (req, res) => {
  const { message, session } = req.body || {};
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required.' });
  }
  const response = await handleAssistantMessage(message, session);
  res.json(response);
});

app.post('/api/public/newsletter', (req, res) => {
  const { email } = req.body || {};
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(String(email).trim().toLowerCase());
    res.status(201).json({ message: 'Subscribed! You will receive workshop alerts and batch updates.' });
  } catch {
    res.status(200).json({ message: 'You are already subscribed to Vortex Dance Academy updates.' });
  }
});

// ==================== ADMIN AUTH ROUTES ====================

app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(String(email).trim().toLowerCase()) as
    | { id: number; email: string; password_hash: string; name: string }
    | undefined;

  if (!admin || !bcrypt.compareSync(String(password), admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  const token = signAdminToken({ id: admin.id, email: admin.email, name: admin.name });
  res.cookie('vortex_admin_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });

  res.json({
    token,
    admin: { id: admin.id, email: admin.email, name: admin.name },
  });
});

app.post('/api/admin/logout', (_req, res) => {
  res.clearCookie('vortex_admin_token', { path: '/' });
  res.json({ message: 'Logged out' });
});

app.get('/api/admin/me', requireAdmin, (req: AuthRequest, res) => {
  res.json({ admin: req.admin });
});

app.post('/api/admin/change-password', requireAdmin, (req: AuthRequest, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }
  const admin = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.admin!.id) as {
    id: number;
    password_hash: string;
  };
  if (!bcrypt.compareSync(String(currentPassword), admin.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  const newHash = bcrypt.hashSync(String(newPassword), 10);
  db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(newHash, req.admin!.id);
  res.json({ message: 'Password updated successfully.' });
});

// ==================== ADMIN CMS ROUTES ====================

app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  const counts = {
    classes: (db.prepare('SELECT COUNT(*) as c FROM dance_classes').get() as { c: number }).c,
    instructors: (db.prepare('SELECT COUNT(*) as c FROM instructors').get() as { c: number }).c,
    batches: (db.prepare('SELECT COUNT(*) as c FROM timetable_batches').get() as { c: number }).c,
    gallery: (db.prepare('SELECT COUNT(*) as c FROM gallery_items').get() as { c: number }).c,
    enquiriesTotal: (db.prepare('SELECT COUNT(*) as c FROM enquiries').get() as { c: number }).c,
    enquiriesNew: (db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'New'").get() as { c: number }).c,
    subscribers: (db.prepare('SELECT COUNT(*) as c FROM newsletter_subscribers').get() as { c: number }).c,
  };
  const recentEnquiries = db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 5').all();
  res.json({ counts, recentEnquiries });
});

// Image upload (base64 data URL -> /uploads/...)
app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const { filename, dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Invalid image data.' });
  }
  const matches = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
  if (!matches) {
    return res.status(400).json({ error: 'Unsupported image format. Use PNG, JPG, or WEBP.' });
  }
  const ext = matches[1].toLowerCase() === 'jpeg' ? 'jpg' : matches[1].toLowerCase();
  const baseName = slugify(String(filename || 'upload').replace(/\.[^.]+$/, '')) || 'asset';
  const finalName = `${baseName}-${Date.now()}.${ext}`;
  const buffer = Buffer.from(matches[2], 'base64');
  fs.writeFileSync(path.join(uploadsDir, finalName), buffer);
  res.json({ url: `/uploads/${finalName}` });
});

// Site Settings
app.get('/api/admin/settings', requireAdmin, (_req, res) => {
  res.json(getSettingsMap());
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const updates = req.body || {};
  const stmt = db.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  for (const [k, v] of Object.entries(updates)) {
    stmt.run(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
  res.json(getSettingsMap());
});

app.post('/api/admin/test-notification', requireAdmin, async (_req, res) => {
  const result = await sendOwnerNotification({
    student_name: 'Test Student (Demo)',
    phone: '+91 98765 43210',
    preferred_style: 'Hip-Hop',
    age_group: '18+ Years (Adults)',
    message: 'Test notification from Vortex Dance Academy Admin Panel!',
    source: 'Admin Test',
  });
  if (!result.sent) {
    return res.status(400).json({ error: result.error || 'Could not send test message.' });
  }
  res.json({ message: 'Test message sent to your Telegram!' });
});

// Dance Classes CRUD
app.get('/api/admin/classes', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM dance_classes ORDER BY sort_order ASC, id ASC').all());
});

app.post('/api/admin/classes', requireAdmin, (req, res) => {
  const {
    title,
    short_description,
    full_description = '',
    image_url = '/images/hero-dance.jpg',
    level = 'All Levels',
    age_group = 'All Ages',
    duration = '60 mins',
    monthly_fee = '₹2,500 / month',
    featured = 1,
    active = 1,
    sort_order = 0,
  } = req.body || {};
  if (!title || !short_description) {
    return res.status(400).json({ error: 'Title and short description are required.' });
  }
  const slug = `${slugify(title)}-${Date.now().toString().slice(-4)}`;
  const result = db
    .prepare(
      `INSERT INTO dance_classes (title, slug, short_description, full_description, image_url, level, age_group, duration, monthly_fee, featured, active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(title, slug, short_description, full_description || short_description, image_url, level, age_group, duration, monthly_fee, featured ? 1 : 0, active ? 1 : 0, Number(sort_order) || 0);
  res.status(201).json(db.prepare('SELECT * FROM dance_classes WHERE id = ?').get(result.lastInsertRowid));
});

app.put('/api/admin/classes/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { title, short_description, full_description, image_url, level, age_group, duration, monthly_fee, featured, active, sort_order } = req.body || {};
  db.prepare(
    `UPDATE dance_classes SET title=?, short_description=?, full_description=?, image_url=?, level=?, age_group=?, duration=?, monthly_fee=?, featured=?, active=?, sort_order=? WHERE id=?`
  ).run(title, short_description, full_description, image_url, level, age_group, duration, monthly_fee, featured ? 1 : 0, active ? 1 : 0, Number(sort_order) || 0, id);
  res.json(db.prepare('SELECT * FROM dance_classes WHERE id = ?').get(id));
});

app.delete('/api/admin/classes/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM dance_classes WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// Instructors CRUD
app.get('/api/admin/instructors', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM instructors ORDER BY sort_order ASC, id ASC').all());
});

app.post('/api/admin/instructors', requireAdmin, (req, res) => {
  const { name, specialisation, experience, bio, image_url = '/images/class-hiphop.jpg', instagram_url = '', active = 1, sort_order = 0 } = req.body || {};
  if (!name || !specialisation) return res.status(400).json({ error: 'Name and specialisation are required.' });
  const result = db
    .prepare(
      `INSERT INTO instructors (name, specialisation, experience, bio, image_url, instagram_url, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(name, specialisation, experience || '5+ Years Experience', bio || '', image_url, instagram_url, active ? 1 : 0, Number(sort_order) || 0);
  res.status(201).json(db.prepare('SELECT * FROM instructors WHERE id = ?').get(result.lastInsertRowid));
});

app.put('/api/admin/instructors/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { name, specialisation, experience, bio, image_url, instagram_url, active, sort_order } = req.body || {};
  db.prepare(
    `UPDATE instructors SET name=?, specialisation=?, experience=?, bio=?, image_url=?, instagram_url=?, active=?, sort_order=? WHERE id=?`
  ).run(name, specialisation, experience, bio, image_url, instagram_url || '', active ? 1 : 0, Number(sort_order) || 0, id);
  res.json(db.prepare('SELECT * FROM instructors WHERE id = ?').get(id));
});

app.delete('/api/admin/instructors/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM instructors WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// Timetable Batches CRUD
app.get('/api/admin/batches', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM timetable_batches ORDER BY id ASC').all());
});

app.post('/api/admin/batches', requireAdmin, (req, res) => {
  const { dance_style, days, timings, instructor_name, age_group, available_slots = 10, total_slots = 18, level = 'All Levels', active = 1 } = req.body || {};
  if (!dance_style || !timings) return res.status(400).json({ error: 'Dance style and timings are required.' });
  const result = db
    .prepare(
      `INSERT INTO timetable_batches (dance_style, days, timings, instructor_name, age_group, available_slots, total_slots, level, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(dance_style, days || 'Mon / Wed / Fri', timings, instructor_name || 'TBA', age_group || 'All Ages', Number(available_slots), Number(total_slots), level, active ? 1 : 0);
  res.status(201).json(db.prepare('SELECT * FROM timetable_batches WHERE id = ?').get(result.lastInsertRowid));
});

app.put('/api/admin/batches/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { dance_style, days, timings, instructor_name, age_group, available_slots, total_slots, level, active } = req.body || {};
  db.prepare(
    `UPDATE timetable_batches SET dance_style=?, days=?, timings=?, instructor_name=?, age_group=?, available_slots=?, total_slots=?, level=?, active=? WHERE id=?`
  ).run(dance_style, days, timings, instructor_name, age_group, Number(available_slots), Number(total_slots), level, active ? 1 : 0, id);
  res.json(db.prepare('SELECT * FROM timetable_batches WHERE id = ?').get(id));
});

app.delete('/api/admin/batches/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM timetable_batches WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// Gallery CRUD
app.get('/api/admin/gallery', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM gallery_items ORDER BY sort_order ASC, id ASC').all());
});

app.post('/api/admin/gallery', requireAdmin, (req, res) => {
  const { title, category, image_url, caption = '', featured = 0, sort_order = 0 } = req.body || {};
  if (!title || !category || !image_url) return res.status(400).json({ error: 'Title, category, and image URL are required.' });
  const result = db
    .prepare(`INSERT INTO gallery_items (title, category, image_url, caption, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(title, category, image_url, caption, featured ? 1 : 0, Number(sort_order) || 0);
  res.status(201).json(db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(result.lastInsertRowid));
});

app.put('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { title, category, image_url, caption, featured, sort_order } = req.body || {};
  db.prepare(`UPDATE gallery_items SET title=?, category=?, image_url=?, caption=?, featured=?, sort_order=? WHERE id=?`).run(
    title,
    category,
    image_url,
    caption || '',
    featured ? 1 : 0,
    Number(sort_order) || 0,
    id
  );
  res.json(db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(id));
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM gallery_items WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// Testimonials CRUD
app.get('/api/admin/testimonials', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM testimonials ORDER BY id DESC').all());
});

app.post('/api/admin/testimonials', requireAdmin, (req, res) => {
  const { name, role, rating = 5, quote, is_sample = 0, active = 1 } = req.body || {};
  if (!name || !quote) return res.status(400).json({ error: 'Name and quote are required.' });
  const result = db
    .prepare(`INSERT INTO testimonials (name, role, rating, quote, is_sample, active) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(name, role || 'Student', Math.min(5, Math.max(1, Number(rating))), quote, is_sample ? 1 : 0, active ? 1 : 0);
  res.status(201).json(db.prepare('SELECT * FROM testimonials WHERE id = ?').get(result.lastInsertRowid));
});

app.put('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { name, role, rating, quote, is_sample, active } = req.body || {};
  db.prepare(`UPDATE testimonials SET name=?, role=?, rating=?, quote=?, is_sample=?, active=? WHERE id=?`).run(
    name,
    role,
    Math.min(5, Math.max(1, Number(rating))),
    quote,
    is_sample ? 1 : 0,
    active ? 1 : 0,
    id
  );
  res.json(db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id));
});

app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// FAQs CRUD
app.get('/api/admin/faqs', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all());
});

app.post('/api/admin/faqs', requireAdmin, (req, res) => {
  const { question, answer, sort_order = 0, active = 1 } = req.body || {};
  if (!question || !answer) return res.status(400).json({ error: 'Question and answer are required.' });
  const result = db
    .prepare(`INSERT INTO faqs (question, answer, sort_order, active) VALUES (?, ?, ?, ?)`)
    .run(question, answer, Number(sort_order) || 0, active ? 1 : 0);
  res.status(201).json(db.prepare('SELECT * FROM faqs WHERE id = ?').get(result.lastInsertRowid));
});

app.put('/api/admin/faqs/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { question, answer, sort_order, active } = req.body || {};
  db.prepare(`UPDATE faqs SET question=?, answer=?, sort_order=?, active=? WHERE id=?`).run(
    question,
    answer,
    Number(sort_order) || 0,
    active ? 1 : 0,
    id
  );
  res.json(db.prepare('SELECT * FROM faqs WHERE id = ?').get(id));
});

app.delete('/api/admin/faqs/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM faqs WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// Enquiries management
app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM enquiries ORDER BY id DESC').all());
});

app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status, admin_notes } = req.body || {};
  const existing = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) return res.status(404).json({ error: 'Enquiry not found.' });
  db.prepare(`UPDATE enquiries SET status=?, admin_notes=? WHERE id=?`).run(
    status ?? existing.status,
    admin_notes ?? existing.admin_notes,
    id
  );
  res.json(db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id));
});

app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM enquiries WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// Newsletter Subscribers
app.get('/api/admin/newsletter', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM newsletter_subscribers ORDER BY id DESC').all());
});

app.delete('/api/admin/newsletter/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM newsletter_subscribers WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// ==================== PRODUCTION STATIC SERVE ====================
const distDir = path.resolve(process.cwd(), 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Vortex Dance Academy server running on http://localhost:${PORT}`);
});
