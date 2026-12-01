import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Compass, ArrowRight } from 'lucide-react';
import { MagneticButton } from '@/components/landing/kit';

const ease = [0.22, 1, 0.36, 1] as const;

// Full-width hero with real bank architecture + parallax + "Discover Our Bank".
export default function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '22%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.12]);

  return (
    <div ref={ref} id="top" className="relative h-[min(86vh,820px)] min-h-[560px] w-full overflow-hidden">
      <motion.img src="/tour/hero.jpg" alt="VulnBank headquarters" style={{ y, scale }}
        className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-base via-base/50 to-base/70" />
      <div className="absolute inset-0 bg-[radial-gradient(1000px_500px_at_70%_20%,rgba(56,189,248,0.18),transparent_60%)]" />

      <div className="relative mx-auto flex h-full max-w-[1240px] flex-col items-start justify-end px-5 pb-20 md:px-8">
        <motion.span initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.2 }}
          className="glass mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink">
          <Compass size={14} className="text-teal" /> An immersive virtual experience
        </motion.span>
        <motion.h1 initial={reduce ? false : { opacity: 0, y: 26, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.8, ease, delay: 0.3 }}
          className="max-w-3xl font-serif text-5xl font-light leading-[1.03] tracking-tight text-ink md:text-7xl lg:text-[5rem]">
          Discover <span className="italic text-grad">Our Bank</span>
        </motion.h1>
        <motion.p initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.5 }}
          className="mt-5 max-w-xl text-[15px] leading-7 text-ink/80 md:text-base">
          Walk through our headquarters without leaving your seat. Explore every department,
          counter and lounge through an interactive tour built for the modern client.
        </motion.p>
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.62 }}
          className="mt-8 flex flex-wrap items-center gap-3">
          <MagneticButton href="#tour">Explore Virtual Tour <ArrowRight size={16} /></MagneticButton>
          <MagneticButton href="#services" variant="ghost">Our services</MagneticButton>
        </motion.div>
      </div>

      {/* scroll cue */}
      {!reduce && (
        <motion.div className="absolute bottom-6 left-1/2 -translate-x-1/2" animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
          <div className="h-9 w-5 rounded-full border border-white/30 p-1"><div className="h-2 w-full rounded-full bg-teal" /></div>
        </motion.div>
      )}
    </div>
  );
}
