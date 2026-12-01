import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Phone, Mail, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { InstagramIcon, FacebookIcon } from './SocialIcons';
import { useSite } from '../context/SiteContext';

export function Footer() {
  const { data } = useSite();
  const settings = data?.settings;
  const classes = data?.classes || [];

  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setSubStatus(null);
    try {
      const res = await fetch('/api/public/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (res.ok) {
        setSubStatus({ type: 'success', msg: json.message });
        setEmail('');
      } else {
        setSubStatus({ type: 'error', msg: json.error || 'Subscription failed.' });
      }
    } catch {
      setSubStatus({ type: 'error', msg: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#050507] border-t border-white/10 pt-16 pb-8 text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-orange-500 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display font-extrabold tracking-wider text-lg text-white">
                  {settings?.academy_short || 'VORTEX'}
                </span>
                <span className="text-[10px] uppercase tracking-[0.25em] text-zinc-400">
                  Dance Academy
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-zinc-400">
              {settings?.tagline || 'Move With Passion. Dance With Purpose.'} A premier creative studio for movement, discipline, and performance excellence.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={settings?.instagram_url || 'https://instagram.com'}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:border-purple-500 hover:bg-purple-600/20 transition-all"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={settings?.facebook_url || 'https://facebook.com'}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:border-purple-500 hover:bg-purple-600/20 transition-all"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${settings?.whatsapp_number || '919876543210'}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="px-4 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold transition-all"
              >
                <Phone className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider mb-5">
              Explore Studio
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Dance Classes', to: '/classes' },
                { label: 'Our Instructors', to: '/instructors' },
                { label: 'Weekly Timetable', to: '/timetable' },
                { label: 'Performance Gallery', to: '/gallery' },
                { label: 'Contact & Admissions', to: '/contact' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="hover:text-white hover:translate-x-1 inline-block transition-all"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Disciplines */}
          <div>
            <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider mb-5">
              Dance Disciplines
            </h4>
            <ul className="space-y-2.5 text-sm">
              {classes.slice(0, 8).map((cls) => (
                <li key={cls.id}>
                  <Link
                    to="/classes"
                    className="hover:text-purple-400 transition-colors"
                  >
                    {cls.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="space-y-5">
            <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider">
              Visit & Updates
            </h4>
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <span>{settings?.contact_address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-purple-400 shrink-0" />
                <span>{settings?.contact_phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-purple-400 shrink-0" />
                <span>{settings?.contact_email}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                <span>{settings?.opening_hours}</span>
              </div>
            </div>

            <form onSubmit={handleSubscribe} className="pt-2">
              <label className="block text-xs font-semibold text-white mb-2">
                Workshop & Batch Alerts
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  aria-label="Subscribe"
                  className="px-3.5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              {subStatus && (
                <p
                  className={`mt-2 text-xs flex items-center gap-1.5 ${
                    subStatus.type === 'success' ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {subStatus.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  {subStatus.msg}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            © {new Date().getFullYear()} {settings?.academy_name || 'Vortex Dance Academy'}. All rights reserved.
          </p>
          <p className="text-zinc-400">
            Client Proposal & Digital Experience by{' '}
            <span className="text-white font-semibold">The Nord Byte Labs</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
