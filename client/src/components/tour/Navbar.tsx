import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Landmark } from 'lucide-react';
import { MagneticButton } from '@/components/landing/kit';
import { cn } from '@/lib/utils';

const LINKS = [
  { label: 'Virtual Tour', href: '#tour' },
  { label: 'Services', href: '#services' },
  { label: 'Departments', href: '#departments' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <motion.header initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className="sticky top-0 z-50 w-full">
      <div className="mx-auto flex max-w-[1240px] px-4 py-3 md:px-8">
        <div className={cn('flex w-full items-center justify-between rounded-2xl px-4 py-2.5 transition-all', scrolled ? 'glass' : 'bg-transparent')}>
          <a href="#top" className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-teal to-electric text-[#04120f] shadow-glow"><Landmark size={18} /></div>
            <div className="leading-tight"><div className="font-serif text-[16px] font-semibold text-ink">VulnBank</div><div className="text-[9.5px] uppercase tracking-[.22em] text-mut-2">Private Banking</div></div>
          </a>
          <nav className="hidden items-center gap-7 lg:flex">
            {LINKS.map((l) => <a key={l.href} href={l.href} className="ul-anim text-sm font-medium text-mut transition-colors hover:text-ink">{l.label}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <MagneticButton href="#tour" variant="ghost" className="hidden sm:inline-flex">Take the tour</MagneticButton>
            <MagneticButton to="/login">Open account</MagneticButton>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
