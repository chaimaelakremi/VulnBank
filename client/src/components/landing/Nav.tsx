import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Logo } from '@/components/Layout';
import { MagneticButton } from './kit';
import { cn } from '@/lib/utils';

const LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Security', href: '#security' },
  { label: 'Services', href: '#services' },
  { label: 'Numbers', href: '#numbers' },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className="sticky top-0 z-50 w-full">
      <div className={cn('mx-auto flex max-w-[1200px] items-center justify-between px-5 py-3 transition-all md:px-8', scrolled && 'py-2')}>
        <div className={cn('flex w-full items-center justify-between rounded-2xl px-4 py-2.5 transition-all', scrolled ? 'glass' : 'bg-transparent')}>
          <a href="#top"><Logo /></a>
          <nav className="hidden items-center gap-7 md:flex">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} className="ul-anim text-sm font-medium text-mut transition-colors hover:text-ink">{l.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <MagneticButton to="/tour" variant="ghost" className="hidden sm:inline-flex">Virtual tour</MagneticButton>
            <MagneticButton to="/login">Open account</MagneticButton>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
