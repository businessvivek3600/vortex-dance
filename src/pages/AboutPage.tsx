import { Link } from 'react-router-dom';
import { Award, Compass, Flame, Target, ArrowUpRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { StatItem } from '../types';
import { AnimatedCounter } from '../components/AnimatedCounter';

export function AboutPage() {
  const { data, openTrialModal } = useSite();
  if (!data) return null;

  const { settings, instructors } = data;
  let stats: StatItem[] = [];
  try {
    stats = JSON.parse(settings.stats || '[]');
  } catch {
    stats = [];
  }

  return (
    <div className="pt-28 pb-20 bg-[#070709] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Header */}
        <div className="max-w-3xl space-y-4">
          <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-purple-400">
            About {settings.academy_name}
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold leading-tight">
            {settings.about_title}
          </h1>
          <p className="text-lg text-zinc-300 leading-relaxed">{settings.about_story}</p>
        </div>

        {/* Studio Image + Mission/Vision */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-white/10 aspect-[4/3]">
            <img
              src={settings.about_image || '/images/about-studio.jpg'}
              alt="Our dance studio"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 gap-5">
            <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-purple-400 font-semibold text-sm">
                <Target className="w-4 h-4" />
                Our Mission
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">{settings.about_mission}</p>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-orange-400 font-semibold text-sm">
                <Compass className="w-4 h-4" />
                Our Vision
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">{settings.about_vision}</p>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-purple-400 font-semibold text-sm">
                <Flame className="w-4 h-4" />
                Training Philosophy
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">{settings.about_philosophy}</p>
            </div>
          </div>
        </div>

        {/* Achievements Banner */}
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-purple-950/50 via-[#111117] to-orange-950/40 border border-white/10 space-y-4">
          <div className="flex items-center gap-2.5 text-orange-400 text-xs font-mono-label uppercase tracking-widest">
            <Award className="w-4 h-4" />
            Experience &amp; Milestones
          </div>
          <p className="text-lg sm:text-xl font-medium text-white leading-relaxed">
            {settings.about_achievements}
          </p>
        </div>

        {/* Stats */}
        {stats.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-8 border-y border-white/10">
            {stats.map((s, idx) => (
              <div key={idx} className="space-y-1">
                <div className="font-display text-3xl sm:text-5xl font-extrabold text-white">
                  <AnimatedCounter target={Number(s.value) || 0} suffix={s.suffix || ''} />
                </div>
                <p className="text-xs sm:text-sm text-zinc-400">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Faculty CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-8 rounded-3xl bg-[#111117] border border-white/10">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Train With {instructors.length} Specialized Choreographers
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Meet the mentors behind our Hip-Hop, Contemporary, Bollywood, and Classical programs.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/instructors"
              className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors"
            >
              Meet Instructors
            </Link>
            <button
              onClick={() => openTrialModal()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-orange-500 text-white text-sm font-semibold cursor-pointer"
            >
              Book Free Trial
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
