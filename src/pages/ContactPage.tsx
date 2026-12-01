import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import { InstagramIcon, FacebookIcon } from '../components/SocialIcons';
import { useSite } from '../context/SiteContext';
import { TrialForm } from '../components/TrialForm';

export function ContactPage() {
  const { data } = useSite();
  if (!data) return null;

  const { settings } = data;

  return (
    <div className="pt-28 pb-20 bg-[#070709] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="max-w-2xl space-y-3">
          <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-orange-400">
            Get In Touch
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold">
            Contact &amp; Admissions
          </h1>
          <p className="text-zinc-300">
            Visit our studio, chat on WhatsApp, or book your complimentary trial class online.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Details & Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-3xl bg-[#111117] border border-white/10 space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-sm text-white">Academy Address</h3>
                  <p className="text-sm text-zinc-400 mt-0.5">{settings.contact_address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-sm text-white">Phone</h3>
                  <p className="text-sm text-zinc-400 mt-0.5">{settings.contact_phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-sm text-white">Email</h3>
                  <p className="text-sm text-zinc-400 mt-0.5">{settings.contact_email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-sm text-white">Opening Hours</h3>
                  <p className="text-sm text-zinc-400 mt-0.5">{settings.opening_hours}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${settings.whatsapp_number}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Us
                </a>
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold transition-colors"
                >
                  <InstagramIcon className="w-4 h-4 text-purple-400" />
                  Instagram
                </a>
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold transition-colors"
                >
                  <FacebookIcon className="w-4 h-4 text-purple-400" />
                  Facebook
                </a>
              </div>
            </div>

            {/* Google Maps */}
            {settings.google_maps_embed && (
              <div className="rounded-3xl overflow-hidden border border-white/10 h-72 bg-[#111117]">
                <iframe
                  title="Dance Academy Location"
                  src={settings.google_maps_embed}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          {/* Admission & Trial Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#111117] border border-white/10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold mb-2">
              Admission &amp; Trial Class Booking
            </h2>
            <p className="text-sm text-zinc-400 mb-6">
              Fill out the form below to schedule your free trial session or request custom wedding/group choreography.
            </p>
            <TrialForm source="Contact Page Form" />
          </div>
        </div>
      </div>
    </div>
  );
}
