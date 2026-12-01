import { motion } from 'motion/react';
import TourViewer from './TourViewer';
import LocationGallery from './LocationGallery';
import { LOCATIONS, byId } from './data';

// Presentational tour (state is controlled by the page so other sections can
// jump the viewer). Handles prev/next stepping via the supplied goTo.
export default function VirtualTour({ currentId, goTo, back, canBack }: {
  currentId: string; goTo: (id: string) => void; back: () => void; canBack: boolean;
}) {
  const index = LOCATIONS.findIndex((l) => l.id === currentId);
  const step = (dir: number) => goTo(LOCATIONS[(index + dir + LOCATIONS.length) % LOCATIONS.length].id);
  const location = byId(currentId);

  return (
    <div id="tour" className="scroll-mt-24">
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        <TourViewer
          location={location} index={index} total={LOCATIONS.length}
          onHotspot={goTo} onPrev={() => step(-1)} onNext={() => step(1)} onBack={back} canBack={canBack}
        />
      </motion.div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold uppercase tracking-[.16em] text-mut-2">Explore all areas</h3>
          <span className="hidden text-xs text-mut-2 sm:block">Click a card or a hotspot to move</span>
        </div>
        <LocationGallery activeId={currentId} onSelect={goTo} />
      </div>
    </div>
  );
}
