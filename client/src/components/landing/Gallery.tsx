import { motion } from 'motion/react';
import { Rise } from './kit';

// Service/feature cards. Each media area is a gradient placeholder that zooms on
// hover — SWAP the `gradient` for a real <img> (see README) to drop in photography.
const ITEMS = [
  { tag: 'Everyday', title: 'Accounts that feel instant', body: 'Open in minutes, spend anywhere, see every movement in real time.', gradient: 'from-teal/30 to-sky-500/10' },
  { tag: 'Global', title: 'Borderless transfers', body: 'Send across the world in seconds with transparent, honest pricing.', gradient: 'from-sky-400/25 to-teal/10' },
  { tag: 'Wealth', title: 'Statements with clarity', body: 'Beautiful, searchable history that actually makes sense.', gradient: 'from-violet-500/25 to-teal/10' },
  { tag: 'Care', title: '24/7 human support', body: 'Real people, rich conversations, resolved fast.', gradient: 'from-amber-400/20 to-teal/10' },
  { tag: 'Trust', title: 'Security you can feel', body: 'A vault-grade posture — and a live lab to prove it.', gradient: 'from-emerald-400/25 to-sky-500/10' },
  { tag: 'Control', title: 'Your data, your rules', body: 'Granular controls and an admin console that respects you.', gradient: 'from-rose-400/20 to-teal/10' },
];

export default function Gallery() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {ITEMS.map((it, i) => (
        <Rise key={i}>
          <motion.article whileHover={{ y: -8 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="group glass glass-hover overflow-hidden rounded-3xl">
            <div className="relative aspect-[4/3] overflow-hidden">
              {/* SWAP: replace with <img className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" src=… /> */}
              <div className={`absolute inset-0 bg-gradient-to-br ${it.gradient} transition-transform duration-700 group-hover:scale-110`} />
              <div className="absolute inset-0 bg-[radial-gradient(400px_200px_at_50%_0%,rgba(255,255,255,0.08),transparent)]" />
              <div className="absolute inset-0 bg-grid-fade [background-size:32px_32px] opacity-30" />
              <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 text-[11px] font-medium text-ink backdrop-blur">{it.tag}</span>
              {/* label reveals on hover */}
              <div className="absolute inset-x-4 bottom-4 translate-y-3 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                <span className="inline-flex items-center gap-1 text-sm font-medium text-teal">Learn more
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </span>
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-serif text-xl text-ink">{it.title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-mut">{it.body}</p>
            </div>
          </motion.article>
        </Rise>
      ))}
    </div>
  );
}
