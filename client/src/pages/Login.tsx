import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { useAuth } from '@/context/AuthContext';
import { Button, Field } from '@/components/ui';
import { Logo, LabBanner } from '@/components/Layout';
import { Aurora, Magnetic } from '@/components/motion';
import { IconLock } from '@/components/icons';
import Scene3D from '@/components/three/Scene3D';

const SEED = [
  ['alice@vulnbank.local', 'password123', 'user'],
  ['bob@vulnbank.local', 'hunter2', 'user'],
  ['admin@vulnbank.local', 'admin123', 'admin'],
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function Login() {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const reduce = useReducedMotion();
  const io = (o: any) => (reduce ? false : o); // initial offset, skipped under reduced motion

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      if (mode === 'login') await login(email, password);
      else await register(email, password, name);
      nav('/app');
    } catch (e: any) { setErr(e.message || 'Failed'); } finally { setBusy(false); }
  }

  return (
    <div className="relative min-h-screen">
      <LabBanner />
      <Aurora />
      <div className="relative grid min-h-[calc(100vh-34px)] lg:grid-cols-[1.1fr_1fr]">
        {/* Left — cinematic hero with interactive WebGL card */}
        <div className="relative hidden flex-col justify-between overflow-hidden p-12 lg:flex xl:p-16">
          <motion.div initial={io({ opacity: 0, y: -12 })} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="relative z-10">
            <Logo />
          </motion.div>

          {/* interactive 3D bank card — fills the hero, reacts to the pointer */}
          <Scene3D className="pointer-events-auto absolute inset-0 z-0" />

          <div className="pointer-events-none relative z-10 max-w-xl">
            <motion.div initial={io({ opacity: 0, y: 16 })} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6, ease }}
              className="glass mb-7 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-mut">
              <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal" /></span>
              Bank-grade* security, re-imagined
            </motion.div>
            <h1 className="font-display text-6xl font-bold leading-[1.02] tracking-tight text-ink xl:text-7xl [text-shadow:0_2px_30px_rgba(5,7,10,0.8)]">
              {'Banking that'.split(' ').map((w, i) => (
                <motion.span key={i} className="mr-3 inline-block text-ink" initial={io({ opacity: 0, y: 28, filter: 'blur(8px)' })} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.15 + i * 0.08, duration: 0.6, ease }}>{w}</motion.span>
              ))}
              <br />
              <motion.span className="text-grad inline-block" initial={io({ opacity: 0, y: 28, filter: 'blur(8px)' })} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.4, duration: 0.7, ease }}>feels inevitable.</motion.span>
            </h1>
            <motion.p initial={io({ opacity: 0, y: 16 })} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.6, ease }}
              className="mt-6 max-w-sm text-[15px] leading-7 text-mut [text-shadow:0_2px_20px_rgba(5,7,10,0.9)]">
              Instant transfers, intelligent statements and round-the-clock support — wrapped in a vault you can feel.
            </motion.p>
          </div>

          <motion.p initial={io({ opacity: 0 })} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.8 }} className="pointer-events-none relative z-10 text-xs text-mut-2">
            A deliberately vulnerable teaching lab — DVWA / Juice-Shop class. Runs on localhost only.
          </motion.p>
        </div>

        {/* Right — floating glass auth card */}
        <div className="flex items-center justify-center p-6">
          <motion.div initial={io({ opacity: 0, y: 30, scale: 0.98 })} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.2, duration: 0.7, ease }}
            className="glass w-full max-w-sm rounded-3xl p-7 shadow-lift">
            <div className="mb-6 flex items-center justify-between">
              <div className="lg:hidden"><Logo small /></div>
              <div className="hidden lg:block">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-teal/25 to-electric/15 text-teal"><IconLock width={20} height={20} /></div>
              </div>
              <span className="text-xs text-mut-2">{mode === 'login' ? 'Secure sign-in' : 'New account'}</span>
            </div>

            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
            <p className="mt-1 text-sm text-mut">{mode === 'login' ? 'Access your VulnBank vault.' : 'Open a demo account in seconds.'}</p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === 'register' && <Field label="Full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />}
              <Field label="Email" type="text" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@vulnbank.local" autoComplete="username" />
              <Field label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
              {err && <motion.div initial={io({ opacity: 0, height: 0 })} animate={{ opacity: 1, height: 'auto' }} className="rounded-xl border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad">{err}</motion.div>}
              <Button className="w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in securely' : 'Create account'}</Button>
            </form>

            <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="ul-anim mt-4 text-sm text-mut hover:text-ink">
              {mode === 'login' ? "No account? Register" : 'Have an account? Sign in'}
            </button>

            <div className="mt-7 border-t border-line pt-5">
              <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[.15em] text-mut-2">Seeded demo logins</div>
              <div className="space-y-1">
                {SEED.map(([e, p, r]) => (
                  <Magnetic key={e} strength={0.15} onClick={() => { setEmail(e); setPassword(p); setMode('login'); }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors hover:bg-white/5">
                    <span className="font-mono text-ink/90">{e}</span>
                    <span className="text-mut-2">{p} · {r}</span>
                  </Magnetic>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
