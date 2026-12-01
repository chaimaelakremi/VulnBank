// VulnBank landing component kit — reusable cinematic primitives.
// GlassCard · Section · MagneticButton · Marquee  (Nav/Hero/Gallery/Footer are their own files)
import { ReactNode, useRef } from 'react';
import { motion, useReducedMotion, useMotionValue, useSpring } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

const MotionLink = motion(Link);

/* Glassmorphism card: backdrop-blur, 1px light border, soft shadow. */
export function GlassCard({ children, className, hover = true }: { children: ReactNode; className?: string; hover?: boolean }) {
  return <div className={cn('glass rounded-3xl', hover && 'glass-hover', className)}>{children}</div>;
}

/* Section wrapper with a scroll-triggered reveal (children stagger in as they enter view). */
export function Section({ children, className, id, stagger = 0.1 }: { children: ReactNode; className?: string; id?: string; stagger?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.section id={id} className={cn('relative mx-auto w-full max-w-[1200px] px-5 md:px-8', className)}
      initial={reduce ? false : 'hidden'} whileInView="show" viewport={{ once: true, margin: '-80px' }}
      variants={{ show: { transition: { staggerChildren: stagger } } }}>
      {children}
    </motion.section>
  );
}

/* A child that slides/fades/scales in. Pair with <Section>. */
export function Rise({ children, className, y = 36 }: { children: ReactNode; className?: string; y?: number }) {
  return (
    <motion.div className={className}
      variants={{ hidden: { opacity: 0, y, scale: 0.98 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } }}>
      {children}
    </motion.div>
  );
}

/* Magnetic pill button — renders as Link, anchor, or button; pill eases toward the pointer. */
export function MagneticButton({ children, to, href, onClick, variant = 'primary', strength = 0.4, className }: {
  children: ReactNode; to?: string; href?: string; onClick?: () => void; variant?: 'primary' | 'ghost'; strength?: number; className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18 }), sy = useSpring(y, { stiffness: 220, damping: 18 });
  function onMove(e: React.PointerEvent) {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  }
  const reset = () => { x.set(0); y.set(0); };
  const styles = variant === 'primary'
    ? 'bg-gradient-to-b from-teal to-teal-deep text-[#04120f] shadow-glow hover:brightness-110'
    : 'glass text-ink hover:border-teal/40';
  const cls = cn('group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold font-display tracking-tight transition-[filter,border-color] active:scale-[.97]', styles, className);
  const common = { ref: ref as any, onPointerMove: onMove, onPointerLeave: reset, style: { x: sx, y: sy }, className: cls, 'data-magnetic': true };
  if (to) return <MotionLink to={to} {...common}>{children}</MotionLink>;
  if (href) return <motion.a href={href} {...common}>{children}</motion.a>;
  return <motion.button onClick={onClick} {...common}>{children}</motion.button>;
}

/* Infinite marquee band (duplicated track). Pauses under reduced motion. */
export function Marquee({ items, className }: { items: ReactNode[]; className?: string }) {
  const reduce = useReducedMotion();
  const track = (
    <div className={cn('flex shrink-0 items-center gap-12 pr-12', !reduce && 'animate-marquee')}>
      {items.map((it, i) => <div key={i} className="flex items-center gap-3 text-mut">{it}</div>)}
    </div>
  );
  return (
    <div className={cn('relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]', className)}>
      {track}{!reduce && track}
    </div>
  );
}
