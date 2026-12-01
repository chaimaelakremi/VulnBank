import { motion } from 'motion/react';
import { Landmark } from 'lucide-react';
import { MagneticButton } from '@/components/landing/kit';

// Floating top bar for the immersive environment (navigation happens in-scene).
export default function Navbar() {
  return (
    <motion.header initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className="absolute inset-x-0 top-0 z-40">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between px-4 py-4 md:px-8">
        <a href="/" className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-teal to-electric text-[#04120f] shadow-glow"><Landmark size={18} /></div>
          <div className="leading-tight [text-shadow:0_1px_12px_rgba(0,0,0,0.8)]">
            <div className="font-serif text-[16px] font-semibold text-white">VulnBank</div>
            <div className="text-[9.5px] uppercase tracking-[.22em] text-white/60">Private Banking</div>
          </div>
        </a>
        <div className="flex items-center gap-2">
          <MagneticButton to="/login" variant="ghost" className="hidden border-white/20 sm:inline-flex">Sign in</MagneticButton>
          <MagneticButton to="/login">Open account</MagneticButton>
        </div>
      </div>
    </motion.header>
  );
}
