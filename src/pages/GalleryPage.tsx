import { useState } from 'react';
import { X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { GalleryItem } from '../types';

const CATEGORIES = [
  'All',
  'Performances',
  'Studio Sessions',
  'Competitions',
  'Events',
  'Student Performances',
];

export function GalleryPage() {
  const { data } = useSite();
  const [category, setCategory] = useState('All');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  if (!data) return null;

  const filtered =
    category === 'All'
      ? data.gallery
      : data.gallery.filter((g) => g.category === category);

  return (
    <div className="pt-28 pb-20 bg-[#070709] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <span className="inline-block font-mono-label text-xs uppercase tracking-[0.22em] text-purple-400">
            Visual Archive
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold">
            Studio &amp; Stage Gallery
          </h1>
          <p className="text-zinc-300">
            Highlights from our live stage productions, studio rehearsals, national competitions, and student showcases.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                category === cat
                  ? 'bg-gradient-to-r from-purple-600 to-orange-500 text-white'
                  : 'bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry-style Grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setLightbox(item)}
              className="break-inside-avoid group relative rounded-2xl overflow-hidden border border-white/10 cursor-pointer bg-[#111117]"
            >
              <img
                src={item.image_url}
                alt={item.title}
                loading="lazy"
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-5 flex flex-col justify-end">
                <span className="text-[10px] font-mono-label uppercase tracking-wider text-orange-400">
                  {item.category}
                </span>
                <h3 className="font-display font-bold text-lg text-white">{item.title}</h3>
                {item.caption && (
                  <p className="text-xs text-zinc-300 mt-1">{item.caption}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4"
        >
          <button
            onClick={() => setLightbox(null)}
            aria-label="Close lightbox"
            className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full rounded-3xl overflow-hidden bg-[#111117] border border-white/15"
          >
            <img
              src={lightbox.image_url}
              alt={lightbox.title}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
            <div className="p-5">
              <span className="text-xs font-mono-label uppercase text-orange-400">
                {lightbox.category}
              </span>
              <h3 className="font-display text-xl font-bold text-white">{lightbox.title}</h3>
              {lightbox.caption && <p className="text-sm text-zinc-400 mt-1">{lightbox.caption}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
