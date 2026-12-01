import { Landmark } from 'lucide-react';

const COLS = [
  { h: 'Explore', items: ['Virtual Tour', 'Departments', 'Facilities', 'About'] },
  { h: 'Banking', items: ['Personal', 'Business', 'Support', 'ATMs'] },
  { h: 'Company', items: ['Careers', 'Press', 'Security', 'Contact'] },
];

export default function Footer() {
  return (
    <footer className="relative mx-auto mt-24 w-full max-w-[1240px] px-5 pb-10 md:px-8">
      <div className="glass overflow-hidden rounded-[32px] p-8 md:p-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_2fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-teal to-electric text-[#04120f] shadow-glow"><Landmark size={18} /></div>
              <div className="leading-tight"><div className="font-serif text-[16px] font-semibold text-ink">VulnBank</div><div className="text-[9.5px] uppercase tracking-[.22em] text-mut-2">Private Banking</div></div>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-6 text-mut">A premium banking experience you can explore before you visit. Built as a Secure-Web teaching lab.</p>
          </div>
          <div className="grid grid-cols-3 gap-6 text-sm">
            {COLS.map((c) => (
              <div key={c.h}>
                <div className="mb-3 text-[11px] font-semibold uppercase tracking-[.16em] text-mut-2">{c.h}</div>
                <ul className="space-y-2">{c.items.map((it) => <li key={it}><a href="#top" className="ul-anim text-mut hover:text-ink">{it}</a></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-xs text-mut-2 md:flex-row md:items-center">
          <span>© {new Date().getFullYear()} VulnBank — intentionally vulnerable teaching lab. Localhost only. Not a real bank.</span>
          <span>Photography: Unsplash · for demonstration only</span>
        </div>
      </div>
    </footer>
  );
}
