// Adapted from the 21st.dev "Wallet Card" by @educalvolpz (realistic EMV chip,
// pointer-tracking sheen, blur-masked balance). Trimmed to our tokens & data.
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E\")";

function Chip() {
  return (
    <svg className="h-[26px] w-[34px] shrink-0" viewBox="0 0 34 26" fill="none" aria-hidden>
      <defs><linearGradient id="chip" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stopColor="#f4e3ab" /><stop offset="45%" stopColor="#c9a544" /><stop offset="100%" stopColor="#8f6f22" />
      </linearGradient></defs>
      <rect fill="url(#chip)" height="25" rx="4.5" stroke="rgba(0,0,0,.22)" width="33" x=".5" y=".5" />
      <g stroke="rgba(0,0,0,.3)"><path d="M0 8.5H11" /><path d="M0 17.5H11" /><path d="M23 8.5H34" /><path d="M23 17.5H34" /><path d="M11 3.5V22.5" /><path d="M23 3.5V22.5" /><path d="M11 13H23" /></g>
    </svg>
  );
}
function Contactless() {
  return (
    <svg className="h-[18px] w-[18px] text-white/65" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" aria-hidden>
      <path d="M5.5 9.4a5.4 5.4 0 0 1 0 5.2" /><path d="M9.2 7a9.4 9.4 0 0 1 0 10" /><path d="M12.9 4.7a13.4 13.4 0 0 1 0 14.6" />
    </svg>
  );
}

export type CardData = { id: string; label: string; balance: number; iban: string; holder: string; expiry: string; gradient: string };

export default function WalletCard({ card, currency = 'EUR' }: { card: CardData; currency?: string }) {
  const reduce = Boolean(useReducedMotion());
  const [hidden, setHidden] = useState(false);
  const px = useMotionValue(28), py = useMotionValue(18);
  const sx = useSpring(px, { damping: 26, mass: 0.4, stiffness: 140 });
  const sy = useSpring(py, { damping: 26, mass: 0.4, stiffness: 140 });
  const sheen = useMotionTemplate`radial-gradient(120% 90% at ${sx}% ${sy}%, rgba(255,255,255,.30), rgba(255,255,255,.06) 45%, transparent 72%)`;

  const fmt = new Intl.NumberFormat('en-IE', { style: 'currency', currency });
  const text = fmt.format(card.balance);
  const symbol = fmt.formatToParts(card.balance).find((p) => p.type === 'currency')?.value ?? '';
  const chars = hidden ? [...symbol.split(''), ...Array(6).fill('•')] : text.split('');
  const last4 = card.iban.slice(-4);

  return (
    <div className="flex flex-col gap-3">
      <div
        className={cn('relative aspect-[1.586] w-full overflow-hidden rounded-2xl p-5 shadow-lift', card.gradient)}
        onPointerMove={(e) => { if (reduce) return; const r = e.currentTarget.getBoundingClientRect(); px.set(((e.clientX - r.left) / r.width) * 100); py.set(((e.clientY - r.top) / r.height) * 100); }}
        onPointerLeave={() => { px.set(28); py.set(18); }}
      >
        <span className="pointer-events-none absolute inset-0 opacity-[.14] mix-blend-overlay" style={{ backgroundImage: NOISE }} />
        <motion.span className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ backgroundImage: sheen }} />
        <span className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/15" />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5"><Chip /><Contactless /></div>
            <span className="text-[11px] font-medium tracking-wide text-white/70">{card.label}</span>
          </div>
          <div className="flex min-h-[26px]">
            <AnimatePresence initial={false} mode="popLayout">
              {chars.map((c, i) => (
                <motion.span key={`${hidden}-${i}-${c}`} aria-hidden
                  className={cn('text-[26px] font-semibold leading-none tabular-nums text-white', hidden && 'text-white/75')}
                  initial={reduce ? { opacity: 1 } : { filter: 'blur(6px)', opacity: 0 }}
                  animate={{ filter: 'blur(0px)', opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { filter: 'blur(6px)', opacity: 0 }}
                  transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0.1, duration: 0.25, delay: i * 0.018 }}>{c}</motion.span>
              ))}
            </AnimatePresence>
          </div>
          <div className="font-medium tracking-[.14em] text-white/85">•••• •••• •••• {last4}</div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[8px] uppercase tracking-[.14em] text-white/45">Card holder</div>
              <div className="text-[12px] font-medium uppercase tracking-wide text-white/90">{card.holder}</div>
            </div>
            <div>
              <div className="text-[8px] uppercase tracking-[.14em] text-white/45">Valid thru</div>
              <div className="text-[12px] font-medium tabular-nums text-white/90">{card.expiry}</div>
            </div>
            <span className="text-[15px] font-bold italic tracking-tight text-white">VISA</span>
          </div>
        </div>
      </div>
      <button onClick={() => setHidden((h) => !h)} className="w-fit rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-fg transition-colors hover:text-white">
        {hidden ? 'Show balance' : 'Hide balance'}
      </button>
    </div>
  );
}
