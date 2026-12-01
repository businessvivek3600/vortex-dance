import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  Settings,
  Music,
  Users,
  Calendar,
  Image as ImageIcon,
  MessageSquareQuote,
  LogOut,
  Plus,
  Trash2,
  Save,
  Upload,
  ExternalLink,
  CheckCircle2,
  Menu,
  X,
  Shield,
} from 'lucide-react';
import {
  DanceClass,
  Enquiry,
  FAQ,
  GalleryItem,
  Instructor,
  NewsletterSubscriber,
  SiteSettings,
  StatItem,
  Testimonial,
  TimetableBatch,
} from '../../types';
import { useSite } from '../../context/SiteContext';

type Tab =
  | 'overview'
  | 'enquiries'
  | 'settings'
  | 'classes'
  | 'instructors'
  | 'batches'
  | 'gallery'
  | 'community'
  | 'security';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { refresh: refreshPublicSite } = useSite();

  const [tab, setTab] = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Data states
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [classes, setClasses] = useState<DanceClass[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [batches, setBatches] = useState<TimetableBatch[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const token = localStorage.getItem('vortex_admin_token');
      const res = await fetch(url, {
        ...options,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(options.headers || {}),
        },
      });
      if (res.status === 401) {
        localStorage.removeItem('vortex_admin_token');
        navigate('/admin/login', { replace: true });
        throw new Error('Unauthorized');
      }
      return res;
    },
    [navigate]
  );

  const loadAll = useCallback(async () => {
    try {
      const [dashRes, setRes, clsRes, instRes, batRes, galRes, testRes, faqRes, enqRes, subRes] =
        await Promise.all([
          authFetch('/api/admin/dashboard'),
          authFetch('/api/admin/settings'),
          authFetch('/api/admin/classes'),
          authFetch('/api/admin/instructors'),
          authFetch('/api/admin/batches'),
          authFetch('/api/admin/gallery'),
          authFetch('/api/admin/testimonials'),
          authFetch('/api/admin/faqs'),
          authFetch('/api/admin/enquiries'),
          authFetch('/api/admin/newsletter'),
        ]);

      const dash = await dashRes.json();
      setCounts(dash.counts || {});
      setSettings(await setRes.json());
      setClasses(await clsRes.json());
      setInstructors(await instRes.json());
      setBatches(await batRes.json());
      setGallery(await galRes.json());
      setTestimonials(await testRes.json());
      setFaqs(await faqRes.json());
      setEnquiries(await enqRes.json());
      setSubscribers(await subRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    localStorage.removeItem('vortex_admin_token');
    navigate('/admin/login', { replace: true });
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const res = await authFetch('/api/admin/upload', {
            method: 'POST',
            body: JSON.stringify({ filename: file.name, dataUrl: reader.result }),
          });
          if (res.ok) {
            const json = await res.json();
            resolve(json.url);
          } else {
            resolve(null);
          }
        } catch {
          resolve(null);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await authFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    await refreshPublicSite();
    showToast('Site settings saved & published live!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const navItems: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'enquiries',
      label: 'Enquiries & Trials',
      icon: <Inbox className="w-4 h-4" />,
      badge: counts.enquiriesNew || 0,
    },
    { id: 'settings', label: 'Site Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'classes', label: 'Dance Classes', icon: <Music className="w-4 h-4" /> },
    { id: 'instructors', label: 'Instructors', icon: <Users className="w-4 h-4" /> },
    { id: 'batches', label: 'Timetable & Batches', icon: <Calendar className="w-4 h-4" /> },
    { id: 'gallery', label: 'Gallery', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'community', label: 'Reviews, FAQs & Subs', icon: <MessageSquareQuote className="w-4 h-4" /> },
    { id: 'security', label: 'Admin Security', icon: <Shield className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#070709] text-white flex flex-col lg:flex-row">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl bg-emerald-600 text-white text-sm font-semibold shadow-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Mobile Topbar */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-[#0d0d12] border-b border-white/10">
        <span className="font-display font-bold text-lg">Vortex CMS</span>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg bg-white/5 border border-white/10"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 shrink-0 bg-[#0d0d12] border-r border-white/10 p-5 flex flex-col justify-between`}
      >
        <div className="space-y-6">
          <div className="hidden lg:block">
            <h1 className="font-display font-extrabold text-lg text-white">Vortex CMS</h1>
            <p className="text-[11px] text-zinc-400">Full Website Control Panel</p>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-purple-600 text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge ? (
                  <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-bold">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-6 mt-6 border-t border-white/10 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-zinc-300 hover:bg-white/5"
          >
            <ExternalLink className="w-4 h-4" />
            View Live Website
          </a>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-red-400 hover:bg-red-500/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 overflow-y-auto max-w-6xl">
        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <h2 className="font-display text-3xl font-bold">Dashboard Overview</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'New Enquiries', value: counts.enquiriesNew || 0, color: 'text-orange-400' },
                { label: 'Total Enquiries', value: counts.enquiriesTotal || 0, color: 'text-white' },
                { label: 'Dance Classes', value: counts.classes || 0, color: 'text-purple-400' },
                { label: 'Weekly Batches', value: counts.batches || 0, color: 'text-emerald-400' },
              ].map((c) => (
                <div key={c.label} className="p-5 rounded-2xl bg-[#111117] border border-white/10">
                  <p className="text-xs text-zinc-400">{c.label}</p>
                  <p className={`font-display text-3xl font-extrabold mt-1 ${c.color}`}>{c.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#111117] border border-white/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg">Recent Trial &amp; Admission Enquiries</h3>
                <button
                  onClick={() => setTab('enquiries')}
                  className="text-xs font-semibold text-purple-400 hover:underline cursor-pointer"
                >
                  Manage All
                </button>
              </div>
              <div className="space-y-3">
                {enquiries.slice(0, 5).map((e) => (
                  <div
                    key={e.id}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-sm text-white">
                        {e.student_name} • <span className="text-purple-300">{e.preferred_style}</span>
                      </p>
                      <p className="text-xs text-zinc-400">
                        {e.phone} • {e.age_group} • {e.source}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-medium self-start sm:self-auto">
                      {e.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ENQUIRIES */}
        {tab === 'enquiries' && (
          <EnquiriesTab
            enquiries={enquiries}
            authFetch={authFetch}
            onReload={loadAll}
            showToast={showToast}
          />
        )}

        {/* SITE SETTINGS */}
        {tab === 'settings' && settings && (
          <SettingsTab
            settings={settings}
            setSettings={setSettings}
            onSave={saveSettings}
            uploadImage={uploadImage}
          />
        )}

        {/* CLASSES */}
        {tab === 'classes' && (
          <ClassesTab
            classes={classes}
            authFetch={authFetch}
            uploadImage={uploadImage}
            onReload={async () => {
              await loadAll();
              await refreshPublicSite();
            }}
            showToast={showToast}
          />
        )}

        {/* INSTRUCTORS */}
        {tab === 'instructors' && (
          <InstructorsTab
            instructors={instructors}
            authFetch={authFetch}
            uploadImage={uploadImage}
            onReload={async () => {
              await loadAll();
              await refreshPublicSite();
            }}
            showToast={showToast}
          />
        )}

        {/* BATCHES */}
        {tab === 'batches' && (
          <BatchesTab
            batches={batches}
            authFetch={authFetch}
            onReload={async () => {
              await loadAll();
              await refreshPublicSite();
            }}
            showToast={showToast}
          />
        )}

        {/* GALLERY */}
        {tab === 'gallery' && (
          <GalleryTab
            gallery={gallery}
            authFetch={authFetch}
            uploadImage={uploadImage}
            onReload={async () => {
              await loadAll();
              await refreshPublicSite();
            }}
            showToast={showToast}
          />
        )}

        {/* COMMUNITY (TESTIMONIALS, FAQS, SUBSCRIBERS) */}
        {tab === 'community' && (
          <CommunityTab
            testimonials={testimonials}
            faqs={faqs}
            subscribers={subscribers}
            authFetch={authFetch}
            onReload={async () => {
              await loadAll();
              await refreshPublicSite();
            }}
            showToast={showToast}
          />
        )}

        {/* SECURITY */}
        {tab === 'security' && <SecurityTab authFetch={authFetch} showToast={showToast} />}
      </main>
    </div>
  );
}

/* ==================== SUB-TABS ==================== */

function EnquiriesTab({
  enquiries,
  authFetch,
  onReload,
  showToast,
}: {
  enquiries: Enquiry[];
  authFetch: (u: string, o?: RequestInit) => Promise<Response>;
  onReload: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [filter, setFilter] = useState('All');
  const filtered = filter === 'All' ? enquiries : enquiries.filter((e) => e.status === filter);

  const updateEnquiry = async (id: number, status: string, admin_notes: string) => {
    await authFetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, admin_notes }),
    });
    await onReload();
    showToast('Enquiry updated');
  };

  const deleteEnquiry = async (id: number) => {
    await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    await onReload();
    showToast('Enquiry deleted');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-3xl font-bold">Enquiries &amp; Trial Bookings</h2>
        <div className="flex flex-wrap gap-2">
          {['All', 'New', 'Contacted', 'Trial Scheduled', 'Enrolled', 'Archived'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                filter === s ? 'bg-purple-600 text-white' : 'bg-white/5 text-zinc-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((e) => (
          <div key={e.id} className="p-5 rounded-2xl bg-[#111117] border border-white/10 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-white text-base">
                  {e.student_name}{' '}
                  {e.parent_name && <span className="text-xs text-zinc-400">(Parent: {e.parent_name})</span>}
                </h3>
                <p className="text-xs text-purple-300">
                  {e.preferred_style} • {e.age_group} {e.preferred_batch ? `• ${e.preferred_batch}` : ''}
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  Phone: {e.phone} {e.email ? `• ${e.email}` : ''} • Source: {e.source}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={e.status}
                  onChange={(ev) => updateEnquiry(e.id, ev.target.value, e.admin_notes)}
                  className="bg-[#070709] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  {['New', 'Contacted', 'Trial Scheduled', 'Enrolled', 'Archived'].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => deleteEnquiry(e.id)}
                  className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            {e.message && <p className="text-xs text-zinc-300 bg-white/5 p-3 rounded-xl">{e.message}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsTab({
  settings,
  setSettings,
  onSave,
  uploadImage,
}: {
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings | null>>;
  onSave: (e: React.FormEvent) => void;
  uploadImage: (f: File) => Promise<string | null>;
}) {
  const update = (key: string, val: string) => {
    setSettings((prev) => (prev ? { ...prev, [key]: val } : prev));
  };

  let stats: StatItem[] = [];
  try {
    stats = JSON.parse(settings.stats || '[]');
  } catch {
    stats = [];
  }

  const updateStat = (idx: number, field: keyof StatItem, value: string | number) => {
    const next = [...stats];
    next[idx] = { ...next[idx], [field]: value };
    update('stats', JSON.stringify(next));
  };

  return (
    <form onSubmit={onSave} className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-bold">Site Settings &amp; Content</h2>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-orange-500 text-white text-sm font-semibold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Publish Changes
        </button>
      </div>

      {/* Hero & Brand */}
      <div className="p-6 rounded-2xl bg-[#111117] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-lg text-purple-300">Brand &amp; Hero Section</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Academy Name" value={settings.academy_name} onChange={(v) => update('academy_name', v)} />
          <Field label="Short Brand Mark" value={settings.academy_short} onChange={(v) => update('academy_short', v)} />
          <Field label="Tagline" value={settings.tagline} onChange={(v) => update('tagline', v)} />
          <Field label="Hero Video URL (Optional MP4)" value={settings.hero_video_url} onChange={(v) => update('hero_video_url', v)} />
        </div>
        <Field label="Hero Headline" value={settings.hero_headline} onChange={(v) => update('hero_headline', v)} />
        <TextAreaField label="Hero Subheadline" value={settings.hero_subheadline} onChange={(v) => update('hero_subheadline', v)} />

        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1">
            <Field label="Hero Background Image URL" value={settings.hero_image} onChange={(v) => update('hero_image', v)} />
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer">
            <Upload className="w-4 h-4" />
            Upload Image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const url = await uploadImage(f);
                  if (url) update('hero_image', url);
                }
              }}
            />
          </label>
        </div>
      </div>

      {/* About Us */}
      <div className="p-6 rounded-2xl bg-[#111117] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-lg text-purple-300">About Us &amp; Stats</h3>
        <Field label="About Title" value={settings.about_title} onChange={(v) => update('about_title', v)} />
        <TextAreaField label="Academy Story" value={settings.about_story} onChange={(v) => update('about_story', v)} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextAreaField label="Mission" value={settings.about_mission} onChange={(v) => update('about_mission', v)} />
          <TextAreaField label="Vision" value={settings.about_vision} onChange={(v) => update('about_vision', v)} />
        </div>
        <TextAreaField label="Training Philosophy" value={settings.about_philosophy} onChange={(v) => update('about_philosophy', v)} />
        <TextAreaField label="Achievements" value={settings.about_achievements} onChange={(v) => update('about_achievements', v)} />

        <div className="space-y-2 pt-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Animated Counters
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {stats.map((st, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/10 grid grid-cols-3 gap-2">
                <input
                  value={st.label}
                  onChange={(e) => updateStat(idx, 'label', e.target.value)}
                  className="col-span-3 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  placeholder="Label"
                />
                <input
                  type="number"
                  value={st.value}
                  onChange={(e) => updateStat(idx, 'value', Number(e.target.value))}
                  className="col-span-2 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  value={st.suffix}
                  onChange={(e) => updateStat(idx, 'suffix', e.target.value)}
                  className="bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  placeholder="+"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact, Social & AI */}
      <div className="p-6 rounded-2xl bg-[#111117] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-lg text-purple-300">Contact, Social &amp; AI Assistant</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Phone" value={settings.contact_phone} onChange={(v) => update('contact_phone', v)} />
          <Field label="Email" value={settings.contact_email} onChange={(v) => update('contact_email', v)} />
          <Field label="WhatsApp Number (digits only, e.g. 919876543210)" value={settings.whatsapp_number} onChange={(v) => update('whatsapp_number', v)} />
          <Field label="Opening Hours" value={settings.opening_hours} onChange={(v) => update('opening_hours', v)} />
          <Field label="Instagram URL" value={settings.instagram_url} onChange={(v) => update('instagram_url', v)} />
          <Field label="Facebook URL" value={settings.facebook_url} onChange={(v) => update('facebook_url', v)} />
        </div>
        <Field label="Studio Address" value={settings.contact_address} onChange={(v) => update('contact_address', v)} />
        <Field label="Google Maps Embed URL" value={settings.google_maps_embed} onChange={(v) => update('google_maps_embed', v)} />

        <div className="pt-2 flex items-center gap-3">
          <input
            type="checkbox"
            id="ai_toggle"
            checked={settings.ai_assistant_enabled !== 'false'}
            onChange={(e) => update('ai_assistant_enabled', e.target.checked ? 'true' : 'false')}
          />
          <label htmlFor="ai_toggle" className="text-sm text-zinc-200">
            Enable Studio Assistant Widget on Public Website
          </label>
        </div>

        <div className="pt-4 mt-4 border-t border-white/10 space-y-4">
          <div>
            <h4 className="font-display font-bold text-sm text-emerald-400">
              Free Real-Time Owner Notifications (Telegram Bot — Zero Cost)
            </h4>
            <p className="text-xs text-zinc-400 mt-1">
              Get instant real messages on your phone whenever someone books a trial via the website form or Studio Assistant. Create a free bot via @BotFather on Telegram and paste your Bot Token &amp; Chat ID below.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label="Telegram Bot Token"
              value={settings.telegram_bot_token || ''}
              onChange={(v) => update('telegram_bot_token', v)}
            />
            <Field
              label="Telegram Chat ID"
              value={settings.telegram_chat_id || ''}
              onChange={(v) => update('telegram_chat_id', v)}
            />
          </div>
          <Field
            label="Optional Free Gemini API Key (Google AI Studio)"
            type="password"
            value={settings.gemini_api_key || ''}
            onChange={(v) => update('gemini_api_key', v)}
          />
          <TestNotificationButton />
        </div>
      </div>
    </form>
  );
}

function TestNotificationButton() {
  const [status, setStatus] = useState('');
  const handleTest = async () => {
    setStatus('Sending...');
    const token = localStorage.getItem('vortex_admin_token');
    const res = await fetch('/api/admin/test-notification', {
      method: 'POST',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const json = await res.json();
    setStatus(res.ok ? json.message : json.error || 'Failed');
  };
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={handleTest}
        className="px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold cursor-pointer"
      >
        Send Test Notification
      </button>
      {status && <span className="text-xs text-zinc-300">{status}</span>}
    </div>
  );
}

function ClassesTab({
  classes,
  authFetch,
  uploadImage,
  onReload,
  showToast,
}: {
  classes: DanceClass[];
  authFetch: (u: string, o?: RequestInit) => Promise<Response>;
  uploadImage: (f: File) => Promise<string | null>;
  onReload: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<DanceClass> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      await authFetch(`/api/admin/classes/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
    } else {
      await authFetch('/api/admin/classes', { method: 'POST', body: JSON.stringify(editing) });
    }
    setEditing(null);
    await onReload();
    showToast('Dance class saved');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-bold">Dance Classes ({classes.length})</h2>
        <button
          onClick={() =>
            setEditing({
              title: '',
              short_description: '',
              full_description: '',
              image_url: '/images/hero-dance.jpg',
              level: 'All Levels',
              age_group: 'All Ages',
              duration: '60 mins',
              monthly_fee: '₹2,500 / month',
              featured: 1,
              active: 1,
              sort_order: classes.length + 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Class
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-[#111117] border border-purple-500/40 space-y-4">
          <h3 className="font-display font-bold text-lg">{editing.id ? 'Edit Class' : 'New Class'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Title" value={editing.title || ''} onChange={(v) => setEditing({ ...editing, title: v })} />
            <Field label="Monthly Fee" value={editing.monthly_fee || ''} onChange={(v) => setEditing({ ...editing, monthly_fee: v })} />
            <Field label="Level" value={editing.level || ''} onChange={(v) => setEditing({ ...editing, level: v })} />
            <Field label="Age Group" value={editing.age_group || ''} onChange={(v) => setEditing({ ...editing, age_group: v })} />
          </div>
          <TextAreaField label="Short Description" value={editing.short_description || ''} onChange={(v) => setEditing({ ...editing, short_description: v })} />
          <TextAreaField label="Full Description" value={editing.full_description || ''} onChange={(v) => setEditing({ ...editing, full_description: v })} />
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Field label="Image URL" value={editing.image_url || ''} onChange={(v) => setEditing({ ...editing, image_url: v })} />
            </div>
            <label className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer">
              Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = await uploadImage(f);
                    if (url) setEditing({ ...editing, image_url: url });
                  }
                }}
              />
            </label>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-semibold cursor-pointer">
              Save Class
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-xl bg-white/10 text-xs cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {classes.map((c) => (
          <div key={c.id} className="p-4 rounded-2xl bg-[#111117] border border-white/10 flex gap-4 items-center">
            <img src={c.image_url} alt={c.title} className="w-20 h-20 rounded-xl object-cover shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white truncate">{c.title}</h3>
              <p className="text-xs text-zinc-400">{c.level} • {c.monthly_fee}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(c)} className="px-3 py-1.5 rounded-lg bg-white/10 text-xs cursor-pointer">
                Edit
              </button>
              <button
                onClick={async () => {
                  await authFetch(`/api/admin/classes/${c.id}`, { method: 'DELETE' });
                  await onReload();
                  showToast('Class deleted');
                }}
                className="p-2 rounded-lg bg-red-500/10 text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function InstructorsTab({
  instructors,
  authFetch,
  uploadImage,
  onReload,
  showToast,
}: {
  instructors: Instructor[];
  authFetch: (u: string, o?: RequestInit) => Promise<Response>;
  uploadImage: (f: File) => Promise<string | null>;
  onReload: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<Instructor> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      await authFetch(`/api/admin/instructors/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
    } else {
      await authFetch('/api/admin/instructors', { method: 'POST', body: JSON.stringify(editing) });
    }
    setEditing(null);
    await onReload();
    showToast('Instructor saved');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-bold">Instructors ({instructors.length})</h2>
        <button
          onClick={() =>
            setEditing({
              name: '',
              specialisation: '',
              experience: '8+ Years Experience',
              bio: '',
              image_url: '/images/class-hiphop.jpg',
              instagram_url: '',
              active: 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Instructor
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-[#111117] border border-purple-500/40 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Name" value={editing.name || ''} onChange={(v) => setEditing({ ...editing, name: v })} />
            <Field label="Specialisation" value={editing.specialisation || ''} onChange={(v) => setEditing({ ...editing, specialisation: v })} />
            <Field label="Experience" value={editing.experience || ''} onChange={(v) => setEditing({ ...editing, experience: v })} />
          </div>
          <TextAreaField label="Biography" value={editing.bio || ''} onChange={(v) => setEditing({ ...editing, bio: v })} />
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Field label="Photo URL" value={editing.image_url || ''} onChange={(v) => setEditing({ ...editing, image_url: v })} />
            </div>
            <label className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer">
              Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = await uploadImage(f);
                    if (url) setEditing({ ...editing, image_url: url });
                  }
                }}
              />
            </label>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-semibold cursor-pointer">
              Save
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-xl bg-white/10 text-xs cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {instructors.map((inst) => (
          <div key={inst.id} className="p-4 rounded-2xl bg-[#111117] border border-white/10 flex gap-4 items-center">
            <img src={inst.image_url} alt={inst.name} className="w-16 h-16 rounded-full object-cover shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white truncate">{inst.name}</h3>
              <p className="text-xs text-purple-300 truncate">{inst.specialisation}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(inst)} className="px-3 py-1.5 rounded-lg bg-white/10 text-xs cursor-pointer">
                Edit
              </button>
              <button
                onClick={async () => {
                  await authFetch(`/api/admin/instructors/${inst.id}`, { method: 'DELETE' });
                  await onReload();
                  showToast('Instructor removed');
                }}
                className="p-2 rounded-lg bg-red-500/10 text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BatchesTab({
  batches,
  authFetch,
  onReload,
  showToast,
}: {
  batches: TimetableBatch[];
  authFetch: (u: string, o?: RequestInit) => Promise<Response>;
  onReload: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<TimetableBatch> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      await authFetch(`/api/admin/batches/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
    } else {
      await authFetch('/api/admin/batches', { method: 'POST', body: JSON.stringify(editing) });
    }
    setEditing(null);
    await onReload();
    showToast('Batch saved');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-bold">Timetable &amp; Batches</h2>
        <button
          onClick={() =>
            setEditing({
              dance_style: 'Hip-Hop',
              days: 'Mon / Wed / Fri',
              timings: '6:00 PM – 7:00 PM',
              instructor_name: 'Aarav Mehta',
              age_group: '12+ Years',
              available_slots: 8,
              total_slots: 18,
              level: 'All Levels',
              active: 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Batch
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-[#111117] border border-purple-500/40 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Dance Style" value={editing.dance_style || ''} onChange={(v) => setEditing({ ...editing, dance_style: v })} />
            <Field label="Days" value={editing.days || ''} onChange={(v) => setEditing({ ...editing, days: v })} />
            <Field label="Timings" value={editing.timings || ''} onChange={(v) => setEditing({ ...editing, timings: v })} />
            <Field label="Instructor" value={editing.instructor_name || ''} onChange={(v) => setEditing({ ...editing, instructor_name: v })} />
            <Field label="Age Group" value={editing.age_group || ''} onChange={(v) => setEditing({ ...editing, age_group: v })} />
            <Field label="Available Slots" value={String(editing.available_slots ?? 8)} onChange={(v) => setEditing({ ...editing, available_slots: Number(v) })} />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-semibold cursor-pointer">
              Save Batch
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-xl bg-white/10 text-xs cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {batches.map((b) => (
          <div key={b.id} className="p-4 rounded-2xl bg-[#111117] border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-white">{b.dance_style} — {b.days}</h3>
              <p className="text-xs text-zinc-400">
                {b.timings} • {b.instructor_name} • {b.age_group} • {b.available_slots}/{b.total_slots} slots
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(b)} className="px-3 py-1.5 rounded-lg bg-white/10 text-xs cursor-pointer">
                Edit
              </button>
              <button
                onClick={async () => {
                  await authFetch(`/api/admin/batches/${b.id}`, { method: 'DELETE' });
                  await onReload();
                  showToast('Batch deleted');
                }}
                className="p-2 rounded-lg bg-red-500/10 text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function GalleryTab({
  gallery,
  authFetch,
  uploadImage,
  onReload,
  showToast,
}: {
  gallery: GalleryItem[];
  authFetch: (u: string, o?: RequestInit) => Promise<Response>;
  uploadImage: (f: File) => Promise<string | null>;
  onReload: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<GalleryItem> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      await authFetch(`/api/admin/gallery/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
    } else {
      await authFetch('/api/admin/gallery', { method: 'POST', body: JSON.stringify(editing) });
    }
    setEditing(null);
    await onReload();
    showToast('Gallery updated');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-bold">Gallery ({gallery.length})</h2>
        <button
          onClick={() =>
            setEditing({ title: '', category: 'Performances', image_url: '/images/hero-dance.jpg', caption: '' })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Photo
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-[#111117] border border-purple-500/40 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Title" value={editing.title || ''} onChange={(v) => setEditing({ ...editing, title: v })} />
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Category
              </label>
              <select
                value={editing.category || 'Performances'}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full bg-[#070709] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white"
              >
                {['Performances', 'Studio Sessions', 'Competitions', 'Events', 'Student Performances'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <Field label="Caption" value={editing.caption || ''} onChange={(v) => setEditing({ ...editing, caption: v })} />
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Field label="Image URL" value={editing.image_url || ''} onChange={(v) => setEditing({ ...editing, image_url: v })} />
            </div>
            <label className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer">
              Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = await uploadImage(f);
                    if (url) setEditing({ ...editing, image_url: url });
                  }
                }}
              />
            </label>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-semibold cursor-pointer">
              Save Photo
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-xl bg-white/10 text-xs cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {gallery.map((g) => (
          <div key={g.id} className="rounded-2xl bg-[#111117] border border-white/10 overflow-hidden">
            <img src={g.image_url} alt={g.title} className="w-full aspect-square object-cover" />
            <div className="p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{g.title}</p>
                <p className="text-[10px] text-orange-400">{g.category}</p>
              </div>
              <button
                onClick={async () => {
                  await authFetch(`/api/admin/gallery/${g.id}`, { method: 'DELETE' });
                  await onReload();
                  showToast('Photo removed');
                }}
                className="p-1.5 rounded-lg bg-red-500/10 text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CommunityTab({
  testimonials,
  faqs,
  subscribers,
  authFetch,
  onReload,
  showToast,
}: {
  testimonials: Testimonial[];
  faqs: FAQ[];
  subscribers: NewsletterSubscriber[];
  authFetch: (u: string, o?: RequestInit) => Promise<Response>;
  onReload: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [newTest, setNewTest] = useState({ name: '', role: '', quote: '', rating: 5, is_sample: 0 });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });

  return (
    <div className="space-y-8">
      <h2 className="font-display text-3xl font-bold">Testimonials, FAQs &amp; Subscribers</h2>

      {/* Testimonials */}
      <div className="p-6 rounded-2xl bg-[#111117] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-lg text-purple-300">Testimonials</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Name" value={newTest.name} onChange={(v) => setNewTest({ ...newTest, name: v })} />
          <Field label="Role (e.g. Parent)" value={newTest.role} onChange={(v) => setNewTest({ ...newTest, role: v })} />
        </div>
        <TextAreaField label="Quote" value={newTest.quote} onChange={(v) => setNewTest({ ...newTest, quote: v })} />
        <button
          onClick={async () => {
            if (!newTest.name || !newTest.quote) return;
            await authFetch('/api/admin/testimonials', { method: 'POST', body: JSON.stringify(newTest) });
            setNewTest({ name: '', role: '', quote: '', rating: 5, is_sample: 0 });
            await onReload();
            showToast('Testimonial added');
          }}
          className="px-4 py-2 rounded-xl bg-purple-600 text-xs font-semibold cursor-pointer"
        >
          Add Testimonial
        </button>

        <div className="space-y-2 pt-3">
          {testimonials.map((t) => (
            <div key={t.id} className="p-3 rounded-xl bg-white/5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-white">{t.name} ({t.role})</p>
                <p className="text-xs text-zinc-400">{t.quote}</p>
              </div>
              <button
                onClick={async () => {
                  await authFetch(`/api/admin/testimonials/${t.id}`, { method: 'DELETE' });
                  await onReload();
                }}
                className="p-1.5 rounded-lg bg-red-500/10 text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div className="p-6 rounded-2xl bg-[#111117] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-lg text-purple-300">FAQs</h3>
        <Field label="Question" value={newFaq.question} onChange={(v) => setNewFaq({ ...newFaq, question: v })} />
        <TextAreaField label="Answer" value={newFaq.answer} onChange={(v) => setNewFaq({ ...newFaq, answer: v })} />
        <button
          onClick={async () => {
            if (!newFaq.question || !newFaq.answer) return;
            await authFetch('/api/admin/faqs', { method: 'POST', body: JSON.stringify(newFaq) });
            setNewFaq({ question: '', answer: '' });
            await onReload();
            showToast('FAQ added');
          }}
          className="px-4 py-2 rounded-xl bg-purple-600 text-xs font-semibold cursor-pointer"
        >
          Add FAQ
        </button>

        <div className="space-y-2 pt-3">
          {faqs.map((f) => (
            <div key={f.id} className="p-3 rounded-xl bg-white/5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-white">{f.question}</p>
                <p className="text-xs text-zinc-400">{f.answer}</p>
              </div>
              <button
                onClick={async () => {
                  await authFetch(`/api/admin/faqs/${f.id}`, { method: 'DELETE' });
                  await onReload();
                }}
                className="p-1.5 rounded-lg bg-red-500/10 text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Subscribers */}
      <div className="p-6 rounded-2xl bg-[#111117] border border-white/10 space-y-3">
        <h3 className="font-display font-bold text-lg text-purple-300">
          Newsletter Subscribers ({subscribers.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {subscribers.map((s) => (
            <span key={s.id} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-300">
              {s.email}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function SecurityTab({
  authFetch,
  showToast,
}: {
  authFetch: (u: string, o?: RequestInit) => Promise<Response>;
  showToast: (m: string) => void;
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [err, setErr] = useState('');

  const handleChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await authFetch('/api/admin/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const json = await res.json();
    if (!res.ok) setErr(json.error || 'Failed');
    else {
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated!');
    }
  };

  return (
    <form onSubmit={handleChange} className="max-w-md p-6 rounded-2xl bg-[#111117] border border-white/10 space-y-4">
      <h2 className="font-display text-2xl font-bold">Change Admin Password</h2>
      {err && <p className="text-xs text-red-400">{err}</p>}
      <Field label="Current Password" type="password" value={currentPassword} onChange={setCurrentPassword} />
      <Field label="New Password (min 8 chars)" type="password" value={newPassword} onChange={setNewPassword} />
      <button type="submit" className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-semibold cursor-pointer">
        Update Password
      </button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
        {label}
      </label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 resize-none"
      />
    </div>
  );
}
