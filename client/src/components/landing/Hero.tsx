import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import Scene3D from '@/components/three/Scene3D';
import { MagneticButton } from './kit';
import { IconUp, IconShield } from '@/components/icons';

const ease = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  // Parallax: media drifts & scales, floating label rises, as you scroll past the hero.
  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '18%']);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.08]);
  const labelY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-40%']);

  return (
    <div ref={ref} id="top" className="relative mx-auto max-w-[1200px] px-5 pt-6 md:px-8">
      {/* headline */}
      <div className="relative z-10 mx-auto max-w-4xl pb-10 pt-14 text-center md:pt-20">
        <motion.span initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.15 }}
          className="glass mb-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-mut">
          <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal" /></span>
          Private banking · reimagined for the modern era
        </motion.span>
        <h1 className="font-serif text-5xl font-light leading-[1.02] tracking-tight text-ink md:text-7xl lg:text-[5.4rem]">
          {['Wealth that', 'moves like'].map((line, i) => (
            <motion.span key={i} className="block" initial={reduce ? false : { opacity: 0, y: 26, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.75, ease, delay: 0.2 + i * 0.1 }}>{line}</motion.span>
          ))}
          <motion.span className="block italic text-grad" initial={reduce ? false : { opacity: 0, y: 26, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.8, ease, delay: 0.42 }}>you do.</motion.span>
        </h1>
        <motion.p initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.6 }}
          className="mx-auto mt-6 max-w-xl text-pretty text-[15px] leading-7 text-ink/75 md:text-base">
          Open an account in minutes, move money across borders instantly, and watch every euro
          with clarity. VulnBank is the cinematic front for a Secure-Web teaching lab.
        </motion.p>
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.72 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <MagneticButton to="/login">Open your account</MagneticButton>
          <MagneticButton href="#security" variant="ghost">Explore security</MagneticButton>
        </motion.div>
      </div>

      {/* full-bleed media frame */}
      <motion.div initial={reduce ? false : { opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1, ease, delay: 0.3 }}
        className="relative aspect-[16/9] w-full overflow-hidden rounded-[28px] border border-white/10 shadow-lift md:aspect-[21/9]">
        {/* ── SWAP: replace this block with a real hero <img>/<video> (see README) ── */}
        <motion.div style={{ y: mediaY, scale: mediaScale }} className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(1000px_500px_at_30%_20%,rgba(45,212,191,0.28),transparent_60%),radial-gradient(900px_500px_at_80%_90%,rgba(56,189,248,0.24),transparent_55%),linear-gradient(160deg,#07131a,#05070a)]" />
          <div className="absolute inset-0 bg-grid-fade [background-size:48px_48px] opacity-[0.5] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <div className="absolute inset-0 opacity-[0.15] mix-blend-overlay [background-image:url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%22160%22%20height=%22160%22%3E%3Cfilter%20id=%22n%22%3E%3CfeTurbulence%20type=%22fractalNoise%22%20baseFrequency=%22.9%22%20numOctaves=%222%22/%3E%3C/filter%3E%3Crect%20width=%22100%25%22%20height=%22100%25%22%20filter=%22url(%23n)%22/%3E%3C/svg%3E')]" />
        </motion.div>
        {/* interactive 3D card floating inside the media */}
        <Scene3D className="pointer-events-auto absolute inset-0" />

        {/* floating glass label card */}
        <motion.div style={{ y: labelY }} className="absolute bottom-5 left-5 md:bottom-7 md:left-7">
          <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal/15 text-teal"><IconShield width={18} height={18} /></div>
            <div><div className="font-display text-sm font-semibold text-ink">€2.4B secured*</div><div className="text-xs text-mut-2">*in this lab’s imagination</div></div>
          </div>
        </motion.div>
        <motion.div style={{ y: labelY }} className="absolute right-5 top-5 md:right-7 md:top-7">
          <div className="glass flex items-center gap-2 rounded-2xl px-4 py-2.5">
            <IconUp className="text-good" width={16} height={16} /><span className="font-display text-sm font-semibold text-ink">+4.2%</span><span className="text-xs text-mut-2">this month</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
