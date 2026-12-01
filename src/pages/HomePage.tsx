import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  Clock,
  Play,
  Sparkles,
  Star,
  Users,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { InstagramIcon } from '../components/SocialIcons';
import { useSite } from '../context/SiteContext';
import { StatItem } from '../types';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { TrialForm } from '../components/TrialForm';

export function HomePage() {
  const { data, openTrialModal } = useSite();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const settings = data?.settings || {
    academy_name: 'Vortex Dance Academy',
    hero_headline: 'MOVE WITH PASSION. DANCE WITH PURPOSE.',
    hero_subheadline:
      'Discover your potential, express yourself and become part of a community that lives and breathes dance.',
    hero_image: '/images/hero-dance.jpg',
    hero_video_url: '',
    about_title: 'Where Rhythm Meets Precision & Artistry',
    about_story: '',
    about_mission: '',
    about_philosophy: '',
    about_image: '/images/about-studio.jpg',
    stats: '[]',
    instagram_handle: '@vortexdanceacademy',
    instagram_url: 'https://instagram.com',
  };
  const classes = data?.classes || [];
  const instructors = data?.instructors || [];
  const batches = data?.batches || [];
  const gallery = data?.gallery || [];
  const testimonials = data?.testimonials || [];
  const faqs = data?.faqs || [];

  let stats: StatItem[] = [];
  try {
    stats = JSON.parse(settings.stats || '[]');
  } catch {
    stats = [];
  }

  return (
    <div className="bg-[#070709] text-white overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[92vh] sm:min-h-screen flex items-center justify-center pt-20 pb-20 sm:pt-24 sm:pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Media */}
        {settings.hero_video_url ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            poster={settings.hero_image || '/images/hero-dance.jpg'}
            className="absolute inset-0 w-full h-full object-cover opacity-90 brightness-110"
          >
            <source src={settings.hero_video_url} type="video/mp4" />
          </video>
        ) : (
          <img
            src={settings.hero_image || '/images/hero-dance.jpg'}
            alt="Dancers performing in studio lighting"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-90 brightness-110 animate-slow-zoom"
          />
        )}

        {/* Editorial Overlays (balanced so dancers remain vivid & bright) */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#070709]/55 via-[#070709]/20 to-[#070709]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/70 via-[#070709]/20 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          <div className="lg:col-span-8 space-y-4 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-[10px] sm:text-xs font-mono-label uppercase tracking-[0.18em] text-purple-200">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-orange-500 animate-pulse" />
              {settings.academy_name}
            </div>

            <h1 className="font-display text-[26px] sm:text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] text-white drop-shadow-lg">
              {settings.hero_headline}
            </h1>

            <p className="text-sm sm:text-lg lg:text-xl text-zinc-200 max-w-2xl leading-relaxed drop-shadow">
              {settings.hero_subheadline}
            </p>

            <div className="pt-2 sm:pt-3 flex flex-wrap items-center gap-3 sm:gap-4">
              <Link
                to="/classes"
                className="inline-flex items-center gap-2 px-5 py-3 sm:px-7 sm:py-4 rounded-full bg-white text-black font-semibold text-xs sm:text-sm hover:bg-zinc-200 transition-all shadow-xl"
              >
                Explore Our Classes
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Link>

              <button
                onClick={() => openTrialModal()}
                className="inline-flex items-center gap-2 px-5 py-3 sm:px-7 sm:py-4 rounded-full bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-500 hover:to-orange-400 text-white font-semibold text-xs sm:text-sm shadow-2xl shadow-purple-600/30 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Book a Free Trial
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 hidden lg:flex justify-end">
            <div className="p-5 rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/15 max-w-xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300">
                  <Play className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <p className="text-xs font-mono-label uppercase tracking-wider text-zinc-400">
                    New Batches Open
                  </p>
                  <p className="text-sm font-semibold text-white">8 Specialized Styles</p>
                </div>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                From beginner fundamentals to competitive crew choreography—your first studio trial is complimentary.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ANIMATED COUNTERS */}
      {stats.length > 0 && (
        <section className="relative z-10 border-y border-white/10 bg-[#0b0b10]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((st, idx) => (
                <div key={idx} className="text-center lg:text-left space-y-1">
                  <div className="font-display text-3xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-orange-300">
                    <AnimatedCounter target={Number(st.value) || 0} suffix={st.suffix || ''} />
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-400 font-medium">{st.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. ABOUT US PREVIEW */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-purple-950/30">
              <img
                src={settings.about_image || '/images/about-studio.jpg'}
                alt="Dance studio interior"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="absolute -bottom-5 -right-3 sm:right-6 p-5 rounded-2xl bg-[#111118]/95 backdrop-blur-xl border border-purple-500/30 shadow-xl max-w-[240px]">
              <div className="flex items-center gap-2 text-orange-400 text-xs font-mono-label uppercase tracking-wider mb-1">
                <Award className="w-4 h-4" />
                Excellence
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Sprung hardwood floors, pro acoustics &amp; nationally acclaimed faculty.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-purple-400">
              About The Academy
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              {settings.about_title}
            </h2>
            <p className="text-zinc-300 leading-relaxed">{settings.about_story}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <h3 className="font-display font-bold text-sm text-white mb-1">Our Mission</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{settings.about_mission}</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <h3 className="font-display font-bold text-sm text-white mb-1">Training Philosophy</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{settings.about_philosophy}</p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-purple-400 hover:text-purple-300 transition-colors"
              >
                Read Our Full Story &amp; Achievements
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. DANCE CLASSES (ALL 8 DISCIPLINES) */}
      <section className="py-20 bg-[#0b0b10] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-orange-400 mb-2">
                Curated Disciplines
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold">
                Explore Our Dance Classes
              </h2>
            </div>
            <Link
              to="/classes"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-colors self-start md:self-auto"
            >
              View All Details
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {classes.map((cls) => (
              <div
                key={cls.id}
                className="group rounded-3xl bg-[#111117] border border-white/10 overflow-hidden flex flex-col hover:border-purple-500/50 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={cls.image_url}
                    alt={cls.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111117] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-medium text-purple-300">
                    {cls.level}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white mb-2">
                      {cls.title}
                    </h3>
                    <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3">
                      {cls.short_description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="text-xs font-mono-label text-zinc-300">{cls.monthly_fee}</span>
                    <button
                      onClick={() => openTrialModal({ style: cls.title })}
                      className="px-4 py-2 rounded-full bg-purple-600/20 hover:bg-purple-600 border border-purple-500/40 text-xs font-semibold text-purple-200 hover:text-white transition-all cursor-pointer"
                    >
                      Enquire
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INSTRUCTORS PREVIEW */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-purple-400 mb-2">
              The Faculty
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold">
              Learn From Industry Artists
            </h2>
          </div>
          <Link
            to="/instructors"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-300 hover:text-white"
          >
            All Instructors <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {instructors.slice(0, 4).map((inst) => (
            <div
              key={inst.id}
              className="group rounded-3xl bg-white/[0.03] border border-white/10 overflow-hidden hover:border-orange-500/40 transition-all"
            >
              <div className="aspect-[4/4] overflow-hidden relative">
                <img
                  src={inst.image_url}
                  alt={inst.name}
                  loading="lazy"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <span className="text-[11px] font-mono-label uppercase tracking-wider text-orange-400">
                    {inst.experience}
                  </span>
                  <h3 className="font-display text-xl font-bold text-white">{inst.name}</h3>
                  <p className="text-xs text-purple-300 font-medium">{inst.specialisation}</p>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3">{inst.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. TIMETABLE PREVIEW */}
      <section className="py-20 bg-[#0b0b10] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-orange-400 mb-2">
                Weekly Schedule
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold">
                Timetable &amp; Open Batches
              </h2>
            </div>
            <Link
              to="/timetable"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-colors self-start md:self-auto"
            >
              Interactive Timetable <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {batches.slice(0, 6).map((b) => (
              <div
                key={b.id}
                className="p-5 rounded-2xl bg-[#111117] border border-white/10 hover:border-purple-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display font-bold text-lg text-white">{b.dance_style}</h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-[11px] text-purple-300">
                      {b.age_group}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-orange-400" />
                      {b.days} • {b.timings}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-purple-400" />
                      {b.instructor_name}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="text-right">
                    <span className="block text-xs font-mono-label text-emerald-400">
                      {b.available_slots} slots open
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      openTrialModal({
                        style: b.dance_style,
                        batch: `${b.dance_style} (${b.days} • ${b.timings})`,
                      })
                    }
                    className="px-4 py-2 rounded-full bg-white text-black hover:bg-purple-500 hover:text-white text-xs font-semibold transition-all cursor-pointer"
                  >
                    Enquire
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. GALLERY PREVIEW */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-purple-400 mb-2">
              Visual Stories
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold">
              On Stage &amp; In Studio
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-300 hover:text-white"
          >
            Explore Full Gallery <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {gallery.slice(0, 4).map((item, idx) => (
            <Link
              key={item.id}
              to="/gallery"
              className={`group relative rounded-2xl overflow-hidden border border-white/10 ${
                idx === 0 ? 'col-span-2 row-span-2 aspect-square md:aspect-auto' : 'aspect-square'
              }`}
            >
              <img
                src={item.image_url}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-4 left-4 right-4">
                <span className="text-[10px] font-mono-label uppercase tracking-wider text-orange-400">
                  {item.category}
                </span>
                <h3 className="font-display font-bold text-sm sm:text-base text-white">
                  {item.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. TESTIMONIALS */}
      <section className="py-20 bg-[#0b0b10] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-orange-400 mb-2">
              Community Voices
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold">
              Students &amp; Parents Love Us
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="p-6 rounded-3xl bg-[#111117] border border-white/10 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 text-orange-400">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    {t.is_sample === 1 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-label uppercase text-zinc-400">
                        Sample Review
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">“{t.quote}”</p>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <p className="font-display font-bold text-white text-sm">{t.name}</p>
                  <p className="text-xs text-purple-300">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. INSTAGRAM SOCIAL SECTION */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-purple-950/40 via-[#111117] to-orange-950/30 border border-white/10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono-label uppercase tracking-wider text-purple-300">
              <InstagramIcon className="w-4 h-4" />
              {settings.instagram_handle || '@vortexdanceacademy'}
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold">
              Follow Daily Studio Reels &amp; Cyphers
            </h2>
            <p className="text-sm text-zinc-300 max-w-xl">
              Catch behind-the-scenes choreography drops, weekend workshop recaps, and student spotlight performances.
            </p>
          </div>
          <a
            href={settings.instagram_url || 'https://instagram.com'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-colors shrink-0"
          >
            <InstagramIcon className="w-4 h-4" />
            Follow on Instagram
          </a>
        </div>
      </section>

      {/* 10. FAQ ACCORDION */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-purple-400 mb-2">
            Good To Know
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.id}
                className="rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-semibold text-sm sm:text-base text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-purple-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-zinc-400 leading-relaxed border-t border-white/5 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 11. ADMISSION & TRIAL CLASS BOOKING SECTION */}
      <section className="py-20 bg-[#0b0b10] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-orange-400">
              Start Your Journey
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              Book Your Free Trial Class Today
            </h2>
            <p className="text-zinc-300 leading-relaxed">
              Not sure which batch fits best? Drop your details and our studio coordinator will match you with the ideal level, style, and timing.
            </p>
            <ul className="space-y-3 text-sm text-zinc-300">
              {[
                'Zero-obligation 1st trial session',
                'Beginner-friendly & pro-level batches',
                'Instant WhatsApp confirmation support',
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                  {pt}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#111117] border border-white/10 shadow-2xl">
            <TrialForm source="Homepage Trial Form" />
          </div>
        </div>
      </section>
    </div>
  );
}
