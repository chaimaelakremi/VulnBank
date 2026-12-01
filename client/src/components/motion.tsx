import { useEffect, useRef, useState, ReactNode, forwardRef } from 'react';
import { motion, useInView, useMotionValue, useSpring, useReducedMotion, animate, HTMLMotionProps } from 'motion/react';
import Lenis from 'lenis';
import { cn } from '@/lib/utils';

/* ---------- Lenis smooth inertia scroll ---------- */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true, lerp: 0.1 });
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, [reduce]);
  return <>{children}</>;
}

/* ---------- Custom cursor (dot + easing ring) ---------- */
export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia('(hover: hover) and (pointer: fine)').matches === false) return;
    let rx = 0, ry = 0, x = 0, y = 0, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate(${x}px, ${y}px)`;
      const t = e.target as HTMLElement;
      const interactive = t.closest('a,button,input,textarea,select,[role="switch"],[data-magnetic]');
      ring.current?.classList.toggle('active', !!interactive);
    };
    const loop = () => { rx += (x - rx) * 0.18; ry += (y - ry) * 0.18; if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`; raf = requestAnimationFrame(loop); };
    window.addEventListener('pointermove', move);
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return (<>
    <div ref={ring} className="cursor-ring" aria-hidden />
    <div ref={dot} className="cursor-dot" aria-hidden />
  </>);
}

/* ---------- Reveal: animates in on mount (reliable above-the-fold),
   or on scroll into view when `onScroll` is set (below-the-fold sections). ---------- */
export function Reveal({ children, className, delay = 0, y = 24, onScroll = false }: { children: ReactNode; className?: string; delay?: number; y?: number; onScroll?: boolean }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const reduce = useReducedMotion();
  const show = onScroll ? inView : true; // mount-triggered by default so content never stays hidden
  return (
    <motion.div ref={ref} className={className}
      initial={reduce ? false : { opacity: 0, y }}
      animate={reduce ? undefined : (show ? { opacity: 1, y: 0 } : { opacity: 0, y })}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function Stagger({ children, className, gap = 0.07 }: { children: ReactNode; className?: string; gap?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className}
      initial="hidden" animate="show"
      variants={{ show: { transition: { staggerChildren: gap, delayChildren: 0.05 } } }}>
      {children}
    </motion.div>
  );
}
export const StaggerItem = ({ children, className }: { children: ReactNode; className?: string }) => {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className}
      variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } } }}>
      {children}
    </motion.div>
  );
};

/* ---------- Magnetic button ---------- */
export const Magnetic = forwardRef<HTMLButtonElement, HTMLMotionProps<'button'> & { strength?: number }>(
  ({ children, strength = 0.35, className, ...props }, _ref) => {
    const ref = useRef<HTMLButtonElement>(null);
    const x = useMotionValue(0), y = useMotionValue(0);
    const sx = useSpring(x, { stiffness: 220, damping: 18 });
    const sy = useSpring(y, { stiffness: 220, damping: 18 });
    const reduce = useReducedMotion();
    function onMove(e: React.PointerEvent) {
      if (reduce || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      x.set((e.clientX - (r.left + r.width / 2)) * strength);
      y.set((e.clientY - (r.top + r.height / 2)) * strength);
    }
    return (
      <motion.button ref={ref} style={{ x: sx, y: sy }} onPointerMove={onMove}
        onPointerLeave={() => { x.set(0); y.set(0); }} data-magnetic className={className} {...props}>
        {children}
      </motion.button>
    );
  }
);
Magnetic.displayName = 'Magnetic';

/* ---------- Count-up number ---------- */
export function CountUp({ value, prefix = '', suffix = '', decimals = 2, className }: { value: number; prefix?: string; suffix?: string; decimals?: number; className?: string }) {
  const [display, setDisplay] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) { setDisplay(value); return; }
    const controls = animate(0, value, { duration: 1.1, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setDisplay(v) });
    return () => controls.stop();
  }, [value, reduce]);
  const formatted = new Intl.NumberFormat('en-IE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(display);
  return <span className={cn('tabular-nums', className)}>{prefix}{formatted}{suffix}</span>;
}

/* ---------- Aurora background (adapted from 21st.dev Aurora Hero, recolored teal/electric) ---------- */
export function Aurora({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, tx = 0.5, ty = 0.5, x = 0.5, y = 0.5;
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; };
    const loop = () => { x += (tx - x) * 0.06; y += (ty - y) * 0.06; el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3)); raf = requestAnimationFrame(loop); };
    window.addEventListener('pointermove', move);
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={root} aria-hidden className={cn('pointer-events-none absolute inset-0 -z-10 overflow-hidden [--px:0.5] [--py:0.5]', className)}>
      <div className="absolute left-1/2 top-1/2 size-[44rem] rounded-full bg-teal/20 blur-[120px] animate-aur-a" style={{ translate: 'calc(-80% + var(--px) * 90px) calc(-70% + var(--py) * 60px)' }} />
      <div className="absolute left-1/2 top-1/2 size-[40rem] rounded-full bg-electric/20 blur-[120px] animate-aur-b" style={{ translate: 'calc(-10% - var(--px) * 70px) calc(-60% + var(--py) * 80px)' }} />
      <div className="absolute left-1/2 top-1/2 size-[34rem] rounded-full bg-glow/15 blur-[120px] animate-aur-c" style={{ translate: 'calc(-50% + var(--px) * 50px) calc(-10% - var(--py) * 50px)' }} />
      <div className="absolute inset-0 bg-grid-fade [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
    </div>
  );
}

/* ---------- Skeleton ---------- */
export const Skeleton = ({ className }: { className?: string }) => <div className={cn('skeleton rounded-lg', className)} />;
