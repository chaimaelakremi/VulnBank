import { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Magnetic } from './motion';

export function Button({ className, variant = 'primary', magnetic = true, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' | 'outline'; magnetic?: boolean }) {
  const v = {
    primary: 'text-base bg-gradient-to-b from-teal to-teal-deep text-[#04120f] shadow-glow hover:brightness-110',
    danger: 'bg-bad/90 text-white hover:bg-bad',
    outline: 'glass text-ink hover:border-teal/40',
    ghost: 'bg-transparent text-mut hover:text-ink hover:bg-white/5',
  }[variant];
  const Cmp: any = magnetic ? Magnetic : 'button';
  return (
    <Cmp {...p} className={cn('inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold font-display tracking-tight transition-all active:scale-[.97] disabled:opacity-50 disabled:pointer-events-none', v, className)}>
      {children}
    </Cmp>
  );
}

export function Card({ className, children, hover = false }: { className?: string; children: ReactNode; hover?: boolean }) {
  return <div className={cn('glass rounded-2xl', hover && 'glass-hover', className)}>{children}</div>;
}

export function Field({ label, hint, className, ...p }: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-[13px] font-medium text-mut">{label}</span>}
      <input {...p} className={cn('w-full rounded-xl border border-line bg-black/30 px-3.5 py-2.5 text-sm text-ink placeholder:text-mut-2 outline-none transition-all focus:border-teal/60 focus:bg-black/40 focus:shadow-[0_0_0_3px_rgba(45,212,191,0.12)]', className)} />
      {hint && <span className="mt-1 block text-xs text-mut-2">{hint}</span>}
    </label>
  );
}

export function TextArea({ label, className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-[13px] font-medium text-mut">{label}</span>}
      <textarea {...p} className={cn('w-full rounded-xl border border-line bg-black/30 px-3.5 py-2.5 text-sm text-ink placeholder:text-mut-2 outline-none transition-all focus:border-teal/60 focus:shadow-[0_0_0_3px_rgba(45,212,191,0.12)]', className)} />
    </label>
  );
}

export function Badge({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'good' | 'bad' | 'warn' | 'accent' }) {
  const t = {
    muted: 'bg-white/5 text-mut border-line',
    good: 'bg-good/10 text-good border-good/25',
    bad: 'bg-bad/10 text-bad border-bad/25',
    warn: 'bg-warn/10 text-warn border-warn/25',
    accent: 'bg-teal/10 text-teal border-teal/30',
  }[tone];
  return <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium', t)}>{children}</span>;
}

export function Spinner() {
  return <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/15 border-t-teal" />;
}
