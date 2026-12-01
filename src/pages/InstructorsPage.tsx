import { Sparkles } from 'lucide-react';
import { InstagramIcon } from '../components/SocialIcons';
import { useSite } from '../context/SiteContext';

export function InstructorsPage() {
  const { data, openTrialModal } = useSite();
  if (!data) return null;

  return (
    <div className="pt-28 pb-20 bg-[#070709] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-purple-400">
            Choreographers &amp; Mentors
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold">
            Our Instructors
          </h1>
          <p className="text-zinc-300">
            Every instructor brings years of live stage, competition, and conservatory teaching experience to the studio floor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {data.instructors.map((inst) => (
            <div
              key={inst.id}
              className="rounded-3xl bg-[#111117] border border-white/10 overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-purple-500/40 transition-all"
            >
              <div className="sm:col-span-5 aspect-square sm:aspect-auto relative overflow-hidden">
                <img
                  src={inst.image_url}
                  alt={inst.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="inline-block px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 text-[11px] font-mono-label text-orange-300">
                    {inst.experience}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-white">{inst.name}</h2>
                  <p className="text-sm font-medium text-purple-400">{inst.specialisation}</p>
                  <p className="text-sm text-zinc-300 leading-relaxed pt-2">{inst.bio}</p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                  {inst.instagram_url ? (
                    <a
                      href={inst.instagram_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
                    >
                      <InstagramIcon className="w-4 h-4 text-purple-400" />
                      Instagram
                    </a>
                  ) : (
                    <span />
                  )}
                  <button
                    onClick={() => openTrialModal()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-purple-600 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Train With {inst.name.split(' ')[0]}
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
