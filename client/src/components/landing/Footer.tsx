import { Logo } from '@/components/Layout';
import { MagneticButton } from './kit';

export default function Footer() {
  return (
    <footer className="relative mx-auto mt-24 w-full max-w-[1200px] px-5 pb-10 md:px-8">
      <div className="glass overflow-hidden rounded-[32px] p-8 md:p-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-serif text-3xl leading-tight text-ink md:text-5xl">Ready when you are.</h2>
            <p className="mt-3 max-w-md text-[15px] leading-7 text-mut">Open your VulnBank account and step into the demo — the whole experience runs on your machine, for your Secure-Web coursework.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <MagneticButton to="/login">Open your account</MagneticButton>
              <MagneticButton to="/login" variant="ghost">Sign in</MagneticButton>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6 text-sm md:justify-items-end">
            {[['Product', ['Accounts', 'Transfers', 'Statements', 'Support']], ['Company', ['About', 'Security', 'Careers', 'Press']]].map(([h, items]: any) => (
              <div key={h}>
                <div className="mb-3 text-[11px] font-semibold uppercase tracking-[.16em] text-mut-2">{h}</div>
                <ul className="space-y-2">{items.map((it: string) => <li key={it}><a href="#" className="ul-anim text-mut hover:text-ink">{it}</a></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 md:flex-row md:items-center">
          <Logo />
          <p className="text-xs text-mut-2">© {new Date().getFullYear()} VulnBank — intentionally vulnerable teaching lab. Localhost only. Not a real bank.</p>
        </div>
      </div>
    </footer>
  );
}
