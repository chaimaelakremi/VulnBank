import { useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import {
  ArrowLeft, ChevronLeft, ChevronRight, X, MousePointer2, Footprints,
  Banknote, CreditCard, UserRound, Landmark, Users, Briefcase, Coffee, Wifi, ShieldCheck, Clock, Phone, Info,
} from 'lucide-react';
import { LOCATIONS, byId, type SceneObject, type NavPoint } from './data';
import { cn } from '@/lib/utils';

const ICONS: Record<string, any> = {
  atm: Banknote, card: CreditCard, advisor: UserRound, cash: Landmark, users: Users,
  briefcase: Briefcase, coffee: Coffee, wifi: Wifi, shield: ShieldCheck, clock: Clock, phone: Phone, info: Info,
};

/* ---- a doorway / "walk here" point on the floor ---- */
function WalkPoint({ p, onClick, delay }: { p: NavPoint; onClick: () => void; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.button onClick={onClick} aria-label={p.label}
      initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : delay, duration: reduce ? 0 : 0.5 }}
      className="group absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-teal/40" />
      <span className="flex items-center gap-2 rounded-full border border-white/70 bg-black/55 px-3 py-2 text-sm font-medium text-white backdrop-blur transition-all group-hover:border-teal group-hover:bg-teal group-hover:text-[#04120f]">
        <Footprints size={16} /> <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 group-hover:max-w-[160px] group-hover:opacity-100">{p.label}</span>
      </span>
    </motion.button>
  );
}

/* ---- an inspectable object: hover shows its name, click opens the detail panel ---- */
function ObjectPoint({ o, onOpen, delay }: { o: SceneObject; onOpen: () => void; delay: number }) {
  const Icon = ICONS[o.icon] ?? Info;
  const reduce = useReducedMotion();
  return (
    <motion.button onClick={onOpen} aria-label={o.title}
      initial={reduce ? false : { opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={reduce ? { duration: 0 } : { delay, type: 'spring', stiffness: 240, damping: 18 }}
      className="group absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${o.x}%`, top: `${o.y}%` }}>
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-white/25" />
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/15 text-white shadow-[0_0_0_6px_rgba(255,255,255,0.08)] backdrop-blur-md transition-all group-hover:scale-110 group-hover:border-teal group-hover:bg-teal group-hover:text-[#04120f]">
        <Icon size={18} />
      </span>
      <span className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-black/80 px-2.5 py-1 text-xs font-medium text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
        {o.title} <span className="text-teal">· click</span>
      </span>
    </motion.button>
  );
}

/* ---- slide-in detail panel for a clicked object ---- */
function DetailPanel({ obj, onClose }: { obj: SceneObject | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {obj && (
        <motion.aside
          initial={{ x: '110%', opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: '110%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          className="absolute right-4 top-1/2 z-40 w-[min(360px,calc(100%-2rem))] -translate-y-1/2 md:right-6">
          <div className="glass rounded-3xl p-6">
            <div className="mb-4 flex items-start justify-between">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal/15 text-teal">
                {(() => { const I = ICONS[obj.icon] ?? Info; return <I size={22} />; })()}
              </div>
              <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-mut transition-colors hover:bg-white/10 hover:text-white"><X size={16} /></button>
            </div>
            <h3 className="font-serif text-2xl text-ink">{obj.title}</h3>
            <p className="mt-2 text-sm leading-6 text-mut">{obj.detail}</p>
            {obj.chips && (
              <div className="mt-4 flex flex-wrap gap-2">
                {obj.chips.map((c) => <span key={c} className="rounded-full border border-teal/25 bg-teal/10 px-2.5 py-1 text-xs font-medium text-teal">{c}</span>)}
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

export default function Environment({ currentId, goTo, back, canBack }: {
  currentId: string; goTo: (id: string) => void; back: () => void; canBack: boolean;
}) {
  const reduce = useReducedMotion();
  const index = LOCATIONS.findIndex((l) => l.id === currentId);
  const location = byId(currentId);
  const step = (dir: number) => goTo(LOCATIONS[(index + dir + LOCATIONS.length) % LOCATIONS.length].id);
  const [openObj, setOpenObj] = useState<SceneObject | null>(null);
  const [hinted, setHinted] = useState(false);

  // look-around: move the scene opposite the cursor so you "look" toward it
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 70, damping: 18, mass: 0.6 });
  function onMove(e: React.PointerEvent) {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(-((e.clientX - r.left) / r.width - 0.5) * r.width * 0.045);
    my.set(-((e.clientY - r.top) / r.height - 0.5) * r.height * 0.04);
    if (!hinted) setHinted(true);
  }
  function nav(id: string) { setOpenObj(null); goTo(id); }

  return (
    <section id="tour" className="relative h-full min-h-[560px] w-full overflow-hidden bg-black"
      onPointerMove={onMove} onPointerLeave={() => { mx.set(0); my.set(0); }}>

      {/* scene: parallax + push-in walk transition, with markers that track the image */}
      <AnimatePresence mode="popLayout">
        <motion.div key={location.id} className="absolute inset-0"
          initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 1.3 }}
          animate={{ opacity: 1, scale: 1.13 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.0 }}
          transition={{ duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}>
          <motion.div className="absolute inset-0" style={reduce ? undefined : { x: sx, y: sy }}>
            <img src={location.image} alt={location.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/40" />
            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_200px_60px_rgba(0,0,0,0.7)]" />
            {location.navpoints.map((p, i) => <WalkPoint key={p.target} p={p} delay={0.5 + i * 0.1} onClick={() => nav(p.target)} />)}
            {location.objects.map((o, i) => <ObjectPoint key={o.title} o={o} delay={0.6 + i * 0.12} onOpen={() => setOpenObj(o)} />)}
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* top: back + breadcrumb */}
      <div className="absolute inset-x-0 top-0 z-30 mx-auto flex max-w-[1240px] items-center justify-between p-4 pt-20 md:px-8 md:pt-24">
        <button onClick={() => { setOpenObj(null); back(); }} disabled={!canBack}
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3.5 py-2 text-sm font-medium text-white backdrop-blur transition-colors enabled:hover:bg-black/60 disabled:opacity-40">
          <ArrowLeft size={16} /> Back
        </button>
        <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
          Room {index + 1} of {LOCATIONS.length}
        </span>
      </div>

      {/* side step controls */}
      <div className="absolute inset-y-0 left-0 z-30 flex items-center p-3 md:p-5">
        <button onClick={() => step(-1)} aria-label="Previous space" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-all hover:scale-105 hover:bg-black/60"><ChevronLeft size={20} /></button>
      </div>
      <div className="absolute inset-y-0 right-0 z-30 flex items-center p-3 md:p-5">
        <button onClick={() => step(1)} aria-label="Next space" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-all hover:scale-105 hover:bg-black/60"><ChevronRight size={20} /></button>
      </div>

      {/* caption (room name + description) */}
      <AnimatePresence mode="wait">
        <motion.div key={location.id}
          initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: reduce ? 0 : 0.5 }}
          className="absolute bottom-28 left-0 z-20 w-full max-w-xl p-5 md:bottom-28 md:p-10">
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-teal/30 bg-teal/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal backdrop-blur">
            <MousePointer2 size={11} /> You are in
          </span>
          <h2 className="font-serif text-4xl text-white md:text-6xl">{location.name}</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-white/80 md:text-base">{location.description}</p>
        </motion.div>
      </AnimatePresence>

      {/* look-around hint */}
      <AnimatePresence>
        {!hinted && !reduce && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs text-white/80 backdrop-blur">
            Move your mouse to look around · click points to explore
          </motion.div>
        )}
      </AnimatePresence>

      {/* wayfinder (spatial room map, not cards) */}
      <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/85 to-transparent px-5 pb-5 pt-10 md:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[.18em] text-white/55">
            <span>Wayfinder</span><span className="hidden sm:block">Jump to any space</span>
          </div>
          <div className="flex items-center gap-1.5">
            {LOCATIONS.map((l, i) => {
              const active = l.id === currentId;
              return (
                <button key={l.id} onClick={() => nav(l.id)} aria-label={l.name} title={l.name}
                  className="group relative flex-1">
                  <span className={cn('block h-1.5 w-full rounded-full transition-all', active ? 'bg-teal' : 'bg-white/20 group-hover:bg-white/40')} />
                  <span className={cn('pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-black/80 px-2 py-0.5 text-[10px] opacity-0 backdrop-blur transition-opacity group-hover:opacity-100', active ? 'text-teal' : 'text-white')}>{i + 1}. {l.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <DetailPanel obj={openObj} onClose={() => setOpenObj(null)} />
    </section>
  );
}
