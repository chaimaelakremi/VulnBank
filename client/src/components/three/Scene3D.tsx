import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

// Code-split the WebGL scene so three.js is never in the initial bundle.
const CardScene = lazy(() => import('./CardScene'));

function Fallback() {
  // Graceful placeholder shown while the 3D chunk loads (and as the reduced-motion still).
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative h-40 w-64 rotate-[-8deg] rounded-2xl bg-[linear-gradient(145deg,#0c2b2b,#071a2b)] shadow-[0_30px_80px_-30px_rgba(45,212,191,0.5)] ring-1 ring-white/10">
        <div className="absolute left-5 top-5 h-6 w-8 rounded bg-[#d9b24a]/80" />
        <div className="absolute bottom-5 left-5 font-display text-xs tracking-widest text-white/80">VULNBANK</div>
      </div>
    </div>
  );
}

export default function Scene3D({ className, spin = false, showParticles = true }: { className?: string; spin?: boolean; showParticles?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVis); };
  }, []);

  // Reduced motion => show a static styled card (and never load the WebGL chunk).
  // Otherwise the Canvas always mounts; its render LOOP pauses when offscreen / tab hidden.
  const active = inView && tabVisible;

  return (
    <div ref={ref} className={cn('relative', className)}>
      {reduce ? (
        <Fallback />
      ) : (
        <Suspense fallback={<Fallback />}>
          <CardScene active={active} spin={spin} showParticles={showParticles} />
        </Suspense>
      )}
    </div>
  );
}
