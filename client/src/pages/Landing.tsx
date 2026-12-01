import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { LabBanner, Logo } from '@/components/Layout';
import { CountUp } from '@/components/motion';
import Nav from '@/components/landing/Nav';
import Hero from '@/components/landing/Hero';
import Gallery from '@/components/landing/Gallery';
import Footer from '@/components/landing/Footer';
import { Section, Rise, GlassCard, Marquee } from '@/components/landing/kit';
import { IconShield, IconBolt, IconLock, IconUp } from '@/components/icons';

const TRUST = ['SEPA Instant', 'ISO 27001*', '3-D Secure', 'PSD2 Ready', 'FSCS*', 'GDPR', 'Open Banking'];
const NUMBERS = [
  { v: 2.4, suffix: 'M', label: 'Accounts opened', dec: 1, pre: '' },
  { v: 2.4, suffix: 'B', label: 'Moved this year', dec: 1, pre: '€' },
  { v: 180, suffix: '', label: 'Countries reached', dec: 0, pre: '' },
  { v: 99.99, suffix: '%', label: 'Uptime*', dec: 2, pre: '' },
];

function Intro() {
  const reduce = useReducedMotion();
  const [done, setDone] = useState(reduce);
  useEffect(() => { if (reduce) return; const t = setTimeout(() => setDone(true), 1300); return () => clearTimeout(t); }, [reduce]);
  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-base" exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}><Logo /></motion.div>
          <motion.div className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-teal to-electric" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen">
      <Intro />
      <LabBanner />
      <Nav />
      <Hero />

      {/* trust marquee */}
      <div className="mt-14 border-y border-line py-5">
        <Marquee items={TRUST.map((t) => (<span key={t} className="font-display text-sm tracking-wide">{t}</span>))} />
      </div>

      {/* overview */}
      <Section id="overview" className="mt-28" stagger={0.12}>
        <Rise><span className="text-xs font-semibold uppercase tracking-[.2em] text-teal">The overview</span></Rise>
        <Rise><h2 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-ink md:text-6xl">A bank that gets out of your way — and shows its work.</h2></Rise>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            { icon: IconBolt, t: 'Instant by default', b: 'Transfers that settle while you’re still reading the confirmation.' },
            { icon: IconShield, t: 'Secure by design*', b: 'A vault-grade posture — with every control toggleable, live, in the lab.' },
            { icon: IconLock, t: 'Private, always', b: 'Your data stays yours. No surprises, no fine print traps.' },
          ].map((c) => (
            <Rise key={c.t}>
              <GlassCard className="h-full p-6">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-teal/15 text-teal"><c.icon /></div>
                <h3 className="mt-4 font-display text-lg font-semibold text-ink">{c.t}</h3>
                <p className="mt-1.5 text-sm leading-6 text-mut">{c.b}</p>
              </GlassCard>
            </Rise>
          ))}
        </div>
      </Section>

      {/* security */}
      <Section id="security" className="mt-28">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <Rise>
            <span className="text-xs font-semibold uppercase tracking-[.2em] text-teal">Security</span>
            <h2 className="mt-3 font-serif text-4xl leading-tight text-ink md:text-5xl">Thirteen defenses. One live switch.</h2>
            <p className="mt-4 max-w-md text-[15px] leading-7 text-mut">
              VulnBank doubles as a Secure-Web lab: every protection — from SQL-injection hardening to CSRF tokens — can be flipped on or off in real time, so you can see the attack and the fix side by side.
            </p>
            <ul className="mt-6 space-y-2.5">
              {['Parameterized queries & output encoding', 'CSRF tokens, SameSite, strict CORS', 'JWT allow-list, no alg:none', 'Row-locked transfers, no double-spend'].map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-mut"><span className="grid h-5 w-5 place-items-center rounded-full bg-good/15 text-good"><IconUp width={12} height={12} /></span>{f}</li>
              ))}
            </ul>
          </Rise>
          <Rise>
            <GlassCard className="aspect-square overflow-hidden p-0">
              <div className="relative h-full w-full">
                <div className="absolute inset-0 bg-[radial-gradient(600px_300px_at_50%_30%,rgba(45,212,191,0.25),transparent_60%),linear-gradient(160deg,#07131a,#05070a)]" />
                <div className="absolute inset-0 bg-grid-fade [background-size:40px_40px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
                <div className="absolute inset-0 grid place-items-center">
                  <div className="grid h-28 w-28 place-items-center rounded-[28px] bg-gradient-to-br from-teal to-electric text-[#04120f] shadow-glow"><IconShield width={48} height={48} strokeWidth={1.6} /></div>
                </div>
              </div>
            </GlassCard>
          </Rise>
        </div>
      </Section>

      {/* services gallery */}
      <Section id="services" className="mt-28">
        <Rise><span className="text-xs font-semibold uppercase tracking-[.2em] text-teal">Services</span></Rise>
        <Rise><h2 className="mb-10 mt-3 max-w-2xl font-serif text-4xl leading-tight text-ink md:text-6xl">Everything a modern account should be.</h2></Rise>
        <Gallery />
      </Section>

      {/* numbers */}
      <Section id="numbers" className="mt-28">
        <Rise><div className="glass rounded-[32px] p-8 md:p-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {NUMBERS.map((n) => (
              <div key={n.label}>
                <div className="font-serif text-4xl text-ink md:text-5xl"><CountUp value={n.v} prefix={n.pre} suffix={n.suffix} decimals={n.dec} /></div>
                <div className="mt-1 text-sm text-mut">{n.label}</div>
              </div>
            ))}
          </div>
        </div></Rise>
      </Section>

      <Footer />
    </div>
  );
}
