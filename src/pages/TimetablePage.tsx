import { useState } from 'react';
import { Clock, Users, Calendar } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export function TimetablePage() {
  const { data, openTrialModal } = useSite();
  const [styleFilter, setStyleFilter] = useState('All');

  if (!data) return null;

  const styles = ['All', ...Array.from(new Set(data.batches.map((b) => b.dance_style)))];
  const filtered =
    styleFilter === 'All'
      ? data.batches
      : data.batches.filter((b) => b.dance_style === styleFilter);

  return (
    <div className="pt-28 pb-20 bg-[#070709] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-orange-400">
            Weekly Batches
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold">
            Class Timetable
          </h1>
          <p className="text-zinc-300">
            Filter by dance discipline to find your ideal morning, evening, or weekend batch and reserve a trial spot.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {styles.map((st) => (
            <button
              key={st}
              onClick={() => setStyleFilter(st)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                styleFilter === st
                  ? 'bg-gradient-to-r from-purple-600 to-orange-500 text-white shadow-lg'
                  : 'bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Interactive Schedule Table / Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((batch) => {
            const fillPct = Math.min(
              100,
              Math.round(((batch.total_slots - batch.available_slots) / Math.max(1, batch.total_slots)) * 100)
            );
            return (
              <div
                key={batch.id}
                className="p-6 rounded-3xl bg-[#111117] border border-white/10 hover:border-purple-500/40 flex flex-col justify-between gap-5 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-white">
                        {batch.dance_style}
                      </h2>
                      <span className="text-xs text-purple-300 font-medium">{batch.level}</span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-300">
                      {batch.age_group}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-zinc-300 pt-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-purple-400 shrink-0" />
                      <span>{batch.days}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-orange-400 shrink-0" />
                      <span>{batch.timings}</span>
                    </div>
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <Users className="w-4 h-4 text-purple-400 shrink-0" />
                      <span>Instructor: {batch.instructor_name}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                  <div className="flex-1 max-w-[180px] space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-emerald-400 font-mono-label font-semibold">
                        {batch.available_slots} slots left
                      </span>
                      <span className="text-zinc-500">/{batch.total_slots}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-orange-500 rounded-full"
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      openTrialModal({
                        style: batch.dance_style,
                        batch: `${batch.dance_style} (${batch.days} • ${batch.timings})`,
                      })
                    }
                    className="px-5 py-2.5 rounded-full bg-white text-black hover:bg-purple-600 hover:text-white text-xs font-semibold transition-all cursor-pointer"
                  >
                    Enquire Batch
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
