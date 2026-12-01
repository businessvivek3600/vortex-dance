import React, { useState, useEffect } from 'react';
import { CheckCircle2, MessageCircle, Sparkles, AlertCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';

interface TrialFormProps {
  defaultStyle?: string;
  defaultBatch?: string;
  source?: string;
  onSuccess?: () => void;
}

const AGE_GROUPS = [
  '4 – 7 Years (Junior Kids)',
  '8 – 11 Years (Kids)',
  '12 – 17 Years (Teens)',
  '18+ Years (Adults)',
  'All Ages / Family (Wedding)',
];

export function TrialForm({
  defaultStyle = '',
  defaultBatch = '',
  source = 'Trial Form',
  onSuccess,
}: TrialFormProps) {
  const { data } = useSite();
  const classes = data?.classes || [];
  const batches = data?.batches || [];
  const whatsappNumber = data?.settings?.whatsapp_number || '919876543210';

  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredStyle, setPreferredStyle] = useState(defaultStyle);
  const [ageGroup, setAgeGroup] = useState('18+ Years (Adults)');
  const [preferredBatch, setPreferredBatch] = useState(defaultBatch);
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (defaultStyle) setPreferredStyle(defaultStyle);
  }, [defaultStyle]);

  useEffect(() => {
    if (defaultBatch) setPreferredBatch(defaultBatch);
  }, [defaultBatch]);

  useEffect(() => {
    if (!preferredStyle && classes.length > 0) {
      setPreferredStyle(classes[0].title);
    }
  }, [classes, preferredStyle]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!studentName.trim() || !phone.trim() || !preferredStyle.trim()) {
      setError('Please complete Student Name, Phone Number, and Preferred Dance Style.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_name: studentName,
          parent_name: parentName,
          phone,
          email,
          preferred_style: preferredStyle,
          age_group: ageGroup,
          preferred_batch: preferredBatch,
          message,
          source,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not submit enquiry.');
      } else {
        setSubmitted(true);
        if (onSuccess) onSuccess();
      }
    } catch {
      setError('Network error. Please try again or reach us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsAppUrl = () => {
    const text = `Hi! I'd like to book a Free Trial Class at ${data?.settings?.academy_name || 'Vortex Dance Academy'}.
• Student Name: ${studentName || 'Not specified'}
${parentName ? `• Parent Name: ${parentName}\n` : ''}• Phone: ${phone || 'Not specified'}
• Preferred Style: ${preferredStyle || 'Any'}
• Age Group: ${ageGroup}
${preferredBatch ? `• Preferred Batch: ${preferredBatch}\n` : ''}${message ? `• Note: ${message}` : ''}`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  if (submitted) {
    return (
      <div className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-display text-2xl font-bold text-white">
          Trial Class Request Confirmed!
        </h3>
        <p className="text-sm text-zinc-300 max-w-md mx-auto">
          Thank you, <span className="text-white font-semibold">{studentName}</span>. Our studio coordinator will call or WhatsApp you shortly to confirm your slot for{' '}
          <span className="text-purple-300 font-semibold">{preferredStyle}</span>.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Send Details on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setStudentName('');
              setParentName('');
              setPhone('');
              setMessage('');
            }}
            className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Student Name *
          </label>
          <input
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="e.g. Aarav Sharma"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Parent Name (If under 16)
          </label>
          <input
            type="text"
            value={parentName}
            onChange={(e) => setParentName(e.target.value)}
            placeholder="Optional for adults"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Phone / WhatsApp Number *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Preferred Dance Style *
          </label>
          <select
            value={preferredStyle}
            onChange={(e) => setPreferredStyle(e.target.value)}
            className="w-full bg-[#111116] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
          >
            {classes.map((cls) => (
              <option key={cls.id} value={cls.title}>
                {cls.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Age Group *
          </label>
          <select
            value={ageGroup}
            onChange={(e) => setAgeGroup(e.target.value)}
            className="w-full bg-[#111116] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
          >
            {AGE_GROUPS.map((ag) => (
              <option key={ag} value={ag}>
                {ag}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
          Preferred Batch Timing
        </label>
        <select
          value={preferredBatch}
          onChange={(e) => setPreferredBatch(e.target.value)}
          className="w-full bg-[#111116] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
        >
          <option value="">Flexible / Recommend Best Batch</option>
          {batches.map((b) => (
            <option key={b.id} value={`${b.dance_style} (${b.days} • ${b.timings})`}>
              {b.dance_style} — {b.days} • {b.timings}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
          Message / Experience Level
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your dance goals, prior experience, or preferred trial day..."
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 transition-colors resize-none"
        />
      </div>

      <div className="pt-2 flex flex-col sm:flex-row gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-500 hover:to-orange-400 text-white font-semibold text-sm shadow-lg shadow-purple-600/25 transition-all cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {submitting ? 'Booking Trial...' : 'Book Your Free Trial Class'}
        </button>

        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-semibold text-sm transition-all"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp Enquiry
        </a>
      </div>
    </form>
  );
}
