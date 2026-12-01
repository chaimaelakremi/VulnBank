import { motion } from 'motion/react';
import { LOCATIONS } from './data';
import { cn } from '@/lib/utils';

// Horizontal preview gallery. Click a card to jump the main viewer there.
export default function LocationGallery({ activeId, onSelect }: { activeId: string; onSelect: (id: string) => void }) {
  return (
    <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-3 [scrollbar-width:thin]">
      {LOCATIONS.map((loc, i) => {
        const active = loc.id === activeId;
        return (
          <motion.button
            key={loc.id}
            onClick={() => onSelect(loc.id)}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            className={cn(
              'group relative w-60 shrink-0 overflow-hidden rounded-2xl border text-left transition-colors',
              active ? 'border-teal shadow-glow' : 'border-white/10 hover:border-white/25'
            )}
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <img src={loc.image} alt={loc.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
              {active && <span className="absolute left-3 top-3 rounded-full bg-teal px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#04120f]">Viewing</span>}
            </div>
            <div className="absolute inset-x-0 bottom-0 p-3">
              <div className="font-display text-sm font-semibold text-white">{loc.name}</div>
              <div className="mt-0.5 text-xs text-white/65">{loc.short}</div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
