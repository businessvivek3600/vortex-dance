import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { query, queryOne } from './db.js';
import { ensureSeeded } from './seed.js';
import { requireAdmin, signAdminToken, AuthRequest } from './auth.js';
import { handleAssistantMessage, sendOwnerNotification } from './assistant.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config();

export const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT || 3001);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '15mb' }));

// Ensure Neon Postgres schema & initial seed exist on first request
app.use('/api', async (_req, _res, next) => {
  try {
    await ensureSeeded();
    next();
  } catch (err) {
    next(err);
  }
});

const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
if (!process.env.VERCEL && !fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!process.env.VERCEL) {
  app.use('/uploads', express.static(uploadsDir));
}

const imagesDir = path.resolve(process.cwd(), 'public', 'images');
if (fs.existsSync(imagesDir)) {
  app.use('/images', express.static(imagesDir));
}

async function getSettingsMap(): Promise<Record<string, string>> {
  const rows = await query<{ key: string; value: string }>('SELECT key, value FROM site_settings');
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

app.get('/api/health', async (_req, res) => {
  await query('SELECT 1');
  res.json({ status: 'ok', database: 'neon-postgres', timestamp: new Date().toISOString() });
});

app.get('/api/public/bootstrap', async (_req, res) => {
  res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
  const [settings, classes, instructors, batches, gallery, testimonials, faqs] = await Promise.all([
    getSettingsMap(),
    query('SELECT * FROM dance_classes WHERE active = 1 ORDER BY sort_order ASC, id ASC'),
    query('SELECT * FROM instructors WHERE active = 1 ORDER BY sort_order ASC, id ASC'),
    query('SELECT * FROM timetable_batches WHERE active = 1 ORDER BY id ASC'),
    query('SELECT * FROM gallery_items ORDER BY sort_order ASC, id ASC'),
    query('SELECT * FROM testimonials WHERE active = 1 ORDER BY id DESC'),
    query('SELECT * FROM faqs WHERE active = 1 ORDER BY sort_order ASC, id ASC'),
  ]);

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

app.post('/api/public/enquiries', async (req, res) => {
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

  const inserted = await queryOne<{ id: number }>(
    `INSERT INTO enquiries (student_name, parent_name, phone, email, preferred_style, age_group, preferred_batch, message, source, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'New') RETURNING id`,
    [
      student_name.trim(),
      String(parent_name).trim(),
      cleanPhone,
      String(email).trim(),
      preferred_style.trim(),
      age_group.trim(),
      String(preferred_batch).trim(),
      String(message).trim(),
      String(source).trim(),
    ]
  );

  res.status(201).json({
    id: inserted?.id,
    message: 'Your trial class enquiry has been received! Our studio coordinator will contact you shortly.',
  });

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

app.post('/api/public/newsletter', async (req, res) => {
  const { email } = req.body || {};
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const inserted = await queryOne<{ id: number }>(
    'INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING RETURNING id',
    [cleanEmail]
  );
  if (inserted) {
    res.status(201).json({ message: 'Subscribed! You will receive workshop alerts and batch updates.' });
  } else {
    res.status(200).json({ message: 'You are already subscribed to Vortex Dance Academy updates.' });
  }
});

// ==================== ADMIN AUTH ROUTES ====================

app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const admin = await queryOne<{ id: number; email: string; password_hash: string; name: string }>(
    'SELECT * FROM admins WHERE email = $1',
    [String(email).trim().toLowerCase()]
  );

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

app.post('/api/admin/change-password', requireAdmin, async (req: AuthRequest, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }
  const admin = await queryOne<{ id: number; password_hash: string }>(
    'SELECT id, password_hash FROM admins WHERE id = $1',
    [req.admin!.id]
  );
  if (!admin || !bcrypt.compareSync(String(currentPassword), admin.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  const newHash = bcrypt.hashSync(String(newPassword), 10);
  await query('UPDATE admins SET password_hash = $1 WHERE id = $2', [newHash, req.admin!.id]);
  res.json({ message: 'Password updated successfully.' });
});

// ==================== ADMIN CMS ROUTES ====================

app.get('/api/admin/dashboard', requireAdmin, async (_req, res) => {
  const [c1, c2, c3, c4, c5, c6, c7, recentEnquiries] = await Promise.all([
    queryOne<{ c: string }>('SELECT COUNT(*) as c FROM dance_classes'),
    queryOne<{ c: string }>('SELECT COUNT(*) as c FROM instructors'),
    queryOne<{ c: string }>('SELECT COUNT(*) as c FROM timetable_batches'),
    queryOne<{ c: string }>('SELECT COUNT(*) as c FROM gallery_items'),
    queryOne<{ c: string }>('SELECT COUNT(*) as c FROM enquiries'),
    queryOne<{ c: string }>("SELECT COUNT(*) as c FROM enquiries WHERE status = 'New'"),
    queryOne<{ c: string }>('SELECT COUNT(*) as c FROM newsletter_subscribers'),
    query('SELECT * FROM enquiries ORDER BY id DESC LIMIT 5'),
  ]);

  res.json({
    counts: {
      classes: Number(c1?.c || 0),
      instructors: Number(c2?.c || 0),
      batches: Number(c3?.c || 0),
      gallery: Number(c4?.c || 0),
      enquiriesTotal: Number(c5?.c || 0),
      enquiriesNew: Number(c6?.c || 0),
      subscribers: Number(c7?.c || 0),
    },
    recentEnquiries,
  });
});

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const { filename, dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Invalid image data.' });
  }
  const matches = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
  if (!matches) {
    return res.status(400).json({ error: 'Unsupported image format. Use PNG, JPG, or WEBP.' });
  }

  // In serverless environments (Vercel), return the data URL directly so it persists in Postgres
  if (process.env.VERCEL) {
    return res.json({ url: dataUrl });
  }

  const ext = matches[1].toLowerCase() === 'jpeg' ? 'jpg' : matches[1].toLowerCase();
  const baseName = slugify(String(filename || 'upload').replace(/\.[^.]+$/, '')) || 'asset';
  const finalName = `${baseName}-${Date.now()}.${ext}`;
  const buffer = Buffer.from(matches[2], 'base64');
  fs.writeFileSync(path.join(uploadsDir, finalName), buffer);
  res.json({ url: `/uploads/${finalName}` });
});

app.get('/api/admin/settings', requireAdmin, async (_req, res) => {
  res.json(await getSettingsMap());
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  const updates = req.body || {};
  for (const [k, v] of Object.entries(updates)) {
    await query(
      'INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      [k, typeof v === 'string' ? v : JSON.stringify(v)]
    );
  }
  res.json(await getSettingsMap());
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
app.get('/api/admin/classes', requireAdmin, async (_req, res) => {
  res.json(await query('SELECT * FROM dance_classes ORDER BY sort_order ASC, id ASC'));
});

app.post('/api/admin/classes', requireAdmin, async (req, res) => {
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
  const row = await queryOne(
    `INSERT INTO dance_classes (title, slug, short_description, full_description, image_url, level, age_group, duration, monthly_fee, featured, active, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
    [title, slug, short_description, full_description || short_description, image_url, level, age_group, duration, monthly_fee, featured ? 1 : 0, active ? 1 : 0, Number(sort_order) || 0]
  );
  res.status(201).json(row);
});

app.put('/api/admin/classes/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { title, short_description, full_description, image_url, level, age_group, duration, monthly_fee, featured, active, sort_order } = req.body || {};
  const row = await queryOne(
    `UPDATE dance_classes SET title=$1, short_description=$2, full_description=$3, image_url=$4, level=$5, age_group=$6, duration=$7, monthly_fee=$8, featured=$9, active=$10, sort_order=$11 WHERE id=$12 RETURNING *`,
    [title, short_description, full_description, image_url, level, age_group, duration, monthly_fee, featured ? 1 : 0, active ? 1 : 0, Number(sort_order) || 0, id]
  );
  res.json(row);
});

app.delete('/api/admin/classes/:id', requireAdmin, async (req, res) => {
  await query('DELETE FROM dance_classes WHERE id = $1', [req.params.id]);
  res.json({ deleted: true });
});

// Instructors CRUD
app.get('/api/admin/instructors', requireAdmin, async (_req, res) => {
  res.json(await query('SELECT * FROM instructors ORDER BY sort_order ASC, id ASC'));
});

app.post('/api/admin/instructors', requireAdmin, async (req, res) => {
  const { name, specialisation, experience, bio, image_url = '/images/class-hiphop.jpg', instagram_url = '', active = 1, sort_order = 0 } = req.body || {};
  if (!name || !specialisation) return res.status(400).json({ error: 'Name and specialisation are required.' });
  const row = await queryOne(
    `INSERT INTO instructors (name, specialisation, experience, bio, image_url, instagram_url, active, sort_order) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [name, specialisation, experience || '5+ Years Experience', bio || '', image_url, instagram_url, active ? 1 : 0, Number(sort_order) || 0]
  );
  res.status(201).json(row);
});

app.put('/api/admin/instructors/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, specialisation, experience, bio, image_url, instagram_url, active, sort_order } = req.body || {};
  const row = await queryOne(
    `UPDATE instructors SET name=$1, specialisation=$2, experience=$3, bio=$4, image_url=$5, instagram_url=$6, active=$7, sort_order=$8 WHERE id=$9 RETURNING *`,
    [name, specialisation, experience, bio, image_url, instagram_url || '', active ? 1 : 0, Number(sort_order) || 0, id]
  );
  res.json(row);
});

app.delete('/api/admin/instructors/:id', requireAdmin, async (req, res) => {
  await query('DELETE FROM instructors WHERE id = $1', [req.params.id]);
  res.json({ deleted: true });
});

// Timetable Batches CRUD
app.get('/api/admin/batches', requireAdmin, async (_req, res) => {
  res.json(await query('SELECT * FROM timetable_batches ORDER BY id ASC'));
});

app.post('/api/admin/batches', requireAdmin, async (req, res) => {
  const { dance_style, days, timings, instructor_name, age_group, available_slots = 10, total_slots = 18, level = 'All Levels', active = 1 } = req.body || {};
  if (!dance_style || !timings) return res.status(400).json({ error: 'Dance style and timings are required.' });
  const row = await queryOne(
    `INSERT INTO timetable_batches (dance_style, days, timings, instructor_name, age_group, available_slots, total_slots, level, active) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [dance_style, days || 'Mon / Wed / Fri', timings, instructor_name || 'TBA', age_group || 'All Ages', Number(available_slots), Number(total_slots), level, active ? 1 : 0]
  );
  res.status(201).json(row);
});

app.put('/api/admin/batches/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { dance_style, days, timings, instructor_name, age_group, available_slots, total_slots, level, active } = req.body || {};
  const row = await queryOne(
    `UPDATE timetable_batches SET dance_style=$1, days=$2, timings=$3, instructor_name=$4, age_group=$5, available_slots=$6, total_slots=$7, level=$8, active=$9 WHERE id=$10 RETURNING *`,
    [dance_style, days, timings, instructor_name, age_group, Number(available_slots), Number(total_slots), level, active ? 1 : 0, id]
  );
  res.json(row);
});

app.delete('/api/admin/batches/:id', requireAdmin, async (req, res) => {
  await query('DELETE FROM timetable_batches WHERE id = $1', [req.params.id]);
  res.json({ deleted: true });
});

// Gallery CRUD
app.get('/api/admin/gallery', requireAdmin, async (_req, res) => {
  res.json(await query('SELECT * FROM gallery_items ORDER BY sort_order ASC, id ASC'));
});

app.post('/api/admin/gallery', requireAdmin, async (req, res) => {
  const { title, category, image_url, caption = '', featured = 0, sort_order = 0 } = req.body || {};
  if (!title || !category || !image_url) return res.status(400).json({ error: 'Title, category, and image URL are required.' });
  const row = await queryOne(
    `INSERT INTO gallery_items (title, category, image_url, caption, featured, sort_order) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [title, category, image_url, caption, featured ? 1 : 0, Number(sort_order) || 0]
  );
  res.status(201).json(row);
});

app.put('/api/admin/gallery/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { title, category, image_url, caption, featured, sort_order } = req.body || {};
  const row = await queryOne(
    `UPDATE gallery_items SET title=$1, category=$2, image_url=$3, caption=$4, featured=$5, sort_order=$6 WHERE id=$7 RETURNING *`,
    [title, category, image_url, caption || '', featured ? 1 : 0, Number(sort_order) || 0, id]
  );
  res.json(row);
});

app.delete('/api/admin/gallery/:id', requireAdmin, async (req, res) => {
  await query('DELETE FROM gallery_items WHERE id = $1', [req.params.id]);
  res.json({ deleted: true });
});

// Testimonials CRUD
app.get('/api/admin/testimonials', requireAdmin, async (_req, res) => {
  res.json(await query('SELECT * FROM testimonials ORDER BY id DESC'));
});

app.post('/api/admin/testimonials', requireAdmin, async (req, res) => {
  const { name, role, rating = 5, quote, is_sample = 0, active = 1 } = req.body || {};
  if (!name || !quote) return res.status(400).json({ error: 'Name and quote are required.' });
  const row = await queryOne(
    `INSERT INTO testimonials (name, role, rating, quote, is_sample, active) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [name, role || 'Student', Math.min(5, Math.max(1, Number(rating))), quote, is_sample ? 1 : 0, active ? 1 : 0]
  );
  res.status(201).json(row);
});

app.put('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, role, rating, quote, is_sample, active } = req.body || {};
  const row = await queryOne(
    `UPDATE testimonials SET name=$1, role=$2, rating=$3, quote=$4, is_sample=$5, active=$6 WHERE id=$7 RETURNING *`,
    [name, role, Math.min(5, Math.max(1, Number(rating))), quote, is_sample ? 1 : 0, active ? 1 : 0, id]
  );
  res.json(row);
});

app.delete('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
  await query('DELETE FROM testimonials WHERE id = $1', [req.params.id]);
  res.json({ deleted: true });
});

// FAQs CRUD
app.get('/api/admin/faqs', requireAdmin, async (_req, res) => {
  res.json(await query('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC'));
});

app.post('/api/admin/faqs', requireAdmin, async (req, res) => {
  const { question, answer, sort_order = 0, active = 1 } = req.body || {};
  if (!question || !answer) return res.status(400).json({ error: 'Question and answer are required.' });
  const row = await queryOne(
    `INSERT INTO faqs (question, answer, sort_order, active) VALUES ($1, $2, $3, $4) RETURNING *`,
    [question, answer, Number(sort_order) || 0, active ? 1 : 0]
  );
  res.status(201).json(row);
});

app.put('/api/admin/faqs/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { question, answer, sort_order, active } = req.body || {};
  const row = await queryOne(
    `UPDATE faqs SET question=$1, answer=$2, sort_order=$3, active=$4 WHERE id=$5 RETURNING *`,
    [question, answer, Number(sort_order) || 0, active ? 1 : 0, id]
  );
  res.json(row);
});

app.delete('/api/admin/faqs/:id', requireAdmin, async (req, res) => {
  await query('DELETE FROM faqs WHERE id = $1', [req.params.id]);
  res.json({ deleted: true });
});

// Enquiries management
app.get('/api/admin/enquiries', requireAdmin, async (_req, res) => {
  res.json(await query('SELECT * FROM enquiries ORDER BY id DESC'));
});

app.patch('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status, admin_notes } = req.body || {};
  const existing = await queryOne<{ status: string; admin_notes: string }>(
    'SELECT status, admin_notes FROM enquiries WHERE id = $1',
    [id]
  );
  if (!existing) return res.status(404).json({ error: 'Enquiry not found.' });
  const row = await queryOne(
    `UPDATE enquiries SET status=$1, admin_notes=$2 WHERE id=$3 RETURNING *`,
    [status ?? existing.status, admin_notes ?? existing.admin_notes, id]
  );
  res.json(row);
});

app.delete('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
  await query('DELETE FROM enquiries WHERE id = $1', [req.params.id]);
  res.json({ deleted: true });
});

// Newsletter Subscribers
app.get('/api/admin/newsletter', requireAdmin, async (_req, res) => {
  res.json(await query('SELECT * FROM newsletter_subscribers ORDER BY id DESC'));
});

app.delete('/api/admin/newsletter/:id', requireAdmin, async (req, res) => {
  await query('DELETE FROM newsletter_subscribers WHERE id = $1', [req.params.id]);
  res.json({ deleted: true });
});

// ==================== PRODUCTION STATIC SERVE (NON-VERCEL) ====================
const distDir = path.resolve(process.cwd(), 'dist');
if (!process.env.VERCEL && process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Vortex Dance Academy server running on http://localhost:${PORT}`);
  });
}

export default app;
