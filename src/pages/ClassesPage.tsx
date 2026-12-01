import { useState } from 'react';
import { Clock, Users, Sparkles, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export function ClassesPage() {
  const { data, openTrialModal } = useSite();
  const [search, setSearch] = useState('');

  if (!data) return null;

  const filtered = data.classes.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.short_description.toLowerCase().includes(search.toLowerCase()) ||
      c.age_group.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="pt-28 pb-20 bg-[#070709] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-orange-400">
              8 Core Disciplines
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold">
              Our Dance Classes
            </h1>
            <p className="text-zinc-300">
              Structured training paths for kids, teens, adults, and wedding groups—every class includes a complimentary first trial.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search styles or age group..."
              className="w-full bg-white/5 border border-white/10 rounded-full pl-11 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* Classes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((cls) => (
            <div
              key={cls.id}
              className="group rounded-3xl bg-[#111117] border border-white/10 overflow-hidden flex flex-col hover:border-purple-500/50 transition-all"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={cls.image_url}
                  alt={cls.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111117] via-transparent to-transparent" />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[11px] font-medium text-purple-300">
                    {cls.level}
                  </span>
                </div>
                <span className="absolute bottom-3 right-4 px-3 py-1 rounded-full bg-orange-500/90 text-white text-xs font-semibold">
                  {cls.monthly_fee}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <h2 className="font-display text-2xl font-bold text-white">{cls.title}</h2>
                  <p className="text-sm text-zinc-300 leading-relaxed">{cls.full_description}</p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-4 text-xs text-zinc-400 pt-3 border-t border-white/10">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-purple-400" />
                      {cls.age_group}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-orange-400" />
                      {cls.duration}
                    </span>
                  </div>

                  <button
                    onClick={() => openTrialModal({ style: cls.title })}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-500 hover:to-orange-400 text-white text-sm font-semibold transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    Enquire / Book Free Trial
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
