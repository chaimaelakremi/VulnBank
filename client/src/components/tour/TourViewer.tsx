import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ArrowLeft, MapPin, Maximize2 } from 'lucide-react';
import Hotspot from './Hotspot';
import type { TourLocation } from './data';

// The large viewing area: current image + overlaid hotspots + caption + controls.
export default function TourViewer({
  location, index, total, onHotspot, onPrev, onNext, onBack, canBack,
}: {
  location: TourLocation; index: number; total: number;
  onHotspot: (target: string) => void;
  onPrev: () => void; onNext: () => void; onBack: () => void; canBack: boolean;
}) {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/10 bg-black shadow-lift md:aspect-[21/9]">
      {/* crossfading image */}
      <AnimatePresence mode="popLayout">
        <motion.img
          key={location.id}
          src={location.image}
          alt={location.name}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </AnimatePresence>

      {/* readability gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30" />

      {/* hotspots */}
      {location.hotspots.map((s, i) => (
        <Hotspot key={`${location.id}-${s.target}`} spot={s} delay={0.5 + i * 0.12} onClick={() => onHotspot(s.target)} />
      ))}

      {/* top bar: back + counter */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 md:p-5">
        <button onClick={onBack} disabled={!canBack}
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3.5 py-2 text-sm font-medium text-white backdrop-blur transition-colors enabled:hover:bg-black/60 disabled:opacity-40">
          <ArrowLeft size={16} /> Back
        </button>
        <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
          <MapPin size={13} className="text-teal" /> {index + 1} / {total}
        </span>
      </div>

      {/* caption */}
      <AnimatePresence mode="wait">
        <motion.div key={location.id}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 bottom-0 p-5 md:p-8">
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-teal/30 bg-teal/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal backdrop-blur">
            <Maximize2 size={11} /> Now exploring
          </span>
          <h3 className="font-serif text-3xl text-white md:text-5xl">{location.name}</h3>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/80 md:text-base">{location.description}</p>
        </motion.div>
      </AnimatePresence>

      {/* prev / next */}
      <div className="absolute inset-y-0 left-0 flex items-center p-3 md:p-4">
        <button onClick={onPrev} aria-label="Previous location"
          className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-all hover:scale-105 hover:bg-black/60">
          <ChevronLeft size={20} />
        </button>
      </div>
      <div className="absolute inset-y-0 right-0 flex items-center p-3 md:p-4">
        <button onClick={onNext} aria-label="Next location"
          className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-all hover:scale-105 hover:bg-black/60">
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
