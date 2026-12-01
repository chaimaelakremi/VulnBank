import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import type { Hotspot as HotspotT } from './data';

// A pulsing, clickable marker placed on the tour image (position in %).
export default function Hotspot({ spot, onClick, delay = 0 }: { spot: HotspotT; onClick: () => void; delay?: number }) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, type: 'spring', stiffness: 260, damping: 18 }}
      className="group absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
      aria-label={spot.label}
    >
      {/* ping ring */}
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-teal/50" />
      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-teal/90 text-[#04120f] shadow-[0_0_0_6px_rgba(45,212,191,0.18)] backdrop-blur transition-transform group-hover:scale-110">
        <Plus size={18} strokeWidth={2.6} />
      </span>
      {/* label on hover */}
      <span className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-black/80 px-2.5 py-1 text-xs font-medium text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
        {spot.label}
      </span>
    </motion.button>
  );
}
