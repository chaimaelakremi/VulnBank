import { ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { IconGrid, IconSend, IconList, IconLife, IconUser, IconShield, IconLogout, IconLock } from './icons';

const NAV = [
  { to: '/app', label: 'Dashboard', icon: IconGrid, end: true },
  { to: '/app/transfer', label: 'Transfer', icon: IconSend },
  { to: '/app/statements', label: 'Statements', icon: IconList },
  { to: '/app/support', label: 'Support', icon: IconLife },
  { to: '/app/profile', label: 'Profile', icon: IconUser },
];

export function LabBanner() {
  return (
    <div className="lab-banner">
      <span className="dot" />
      INTENTIONALLY VULNERABLE — LOCAL LAB ONLY — DO NOT DEPLOY
    </div>
  );
}

export function Logo({ small }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-teal to-electric text-[#04120f] shadow-glow">
        <IconLock width={17} height={17} strokeWidth={2.4} />
      </div>
      {!small && (
        <div className="leading-tight">
          <div className="font-display text-[15px] font-bold tracking-tight text-ink">VulnBank</div>
          <div className="text-[9.5px] uppercase tracking-[.22em] text-mut-2">Private Banking</div>
        </div>
      )}
    </div>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const reduce = useReducedMotion();

  return (
    <div className="min-h-screen">
      <LabBanner />
      <div className="mx-auto flex max-w-[1440px] gap-6 px-4 py-6 md:px-8">
        <aside className="sticky top-16 hidden h-[calc(100vh-6rem)] w-64 shrink-0 flex-col justify-between md:flex">
          <div>
            <div className="px-2 pb-8"><Logo /></div>
            <nav className="space-y-1.5">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end}
                  className={({ isActive }) => cn('group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all', isActive ? 'text-ink' : 'text-mut hover:text-ink')}>
                  {({ isActive }) => (<>
                    {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-xl glass" style={{ borderColor: 'rgba(45,212,191,0.3)' }} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                    <n.icon className={cn('transition-colors', isActive ? 'text-teal' : 'opacity-70 group-hover:opacity-100')} /> {n.label}
                  </>)}
                </NavLink>
              ))}
              {user?.role === 'admin' && (
                <NavLink to="/app/admin"
                  className={({ isActive }) => cn('group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all', isActive ? 'text-electric' : 'text-mut hover:text-ink')}>
                  {({ isActive }) => (<>
                    {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-xl glass" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                    <IconShield className={isActive ? 'text-electric' : 'opacity-70'} /> Admin
                  </>)}
                </NavLink>
              )}
            </nav>
          </div>
          <div className="space-y-3">
            <div className="glass rounded-2xl p-3">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-teal/30 to-electric/20 font-display text-sm font-semibold text-teal">{user?.full_name?.[0] ?? 'U'}</div>
                <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{user?.full_name}</div><div className="truncate text-xs text-mut-2">{user?.email}</div></div>
              </div>
            </div>
            <button onClick={() => logout().then(() => nav('/login'))} className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-sm text-mut transition-colors hover:bg-white/5 hover:text-ink">
              <IconLogout /> Sign out
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-20">
          <AnimatePresence mode="wait">
            <motion.div key={loc.pathname}
              initial={reduce ? false : { opacity: 0, y: 16, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reduce ? undefined : { opacity: 0, y: -10, filter: 'blur(4px)' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
