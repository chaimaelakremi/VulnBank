import { Section, Rise } from '@/components/landing/kit';
import { CountUp } from '@/components/motion';

const STATS = [
  { v: 1897, s: '', l: 'Established', dec: 0, p: '' },
  { v: 2.4, s: 'M', l: 'Clients served', dec: 1, p: '' },
  { v: 320, s: '', l: 'Branches', dec: 0, p: '' },
  { v: 99.99, s: '%', l: 'Service uptime*', dec: 2, p: '' },
];

export default function AboutSection() {
  return (
    <Section id="about" className="mt-28">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <Rise>
          <div className="overflow-hidden rounded-3xl border border-white/10 shadow-lift">
            <img src="/tour/about.jpg" alt="Advisors at VulnBank" className="aspect-[4/3] w-full object-cover" />
          </div>
        </Rise>
        <Rise>
          <span className="text-xs font-semibold uppercase tracking-[.2em] text-teal">About us</span>
          <h2 className="mt-3 font-serif text-4xl leading-tight text-ink md:text-5xl">A bank built on trust, designed for people.</h2>
          <p className="mt-4 text-[15px] leading-7 text-mut">
            VulnBank blends the reassurance of classical banking with the clarity of modern design.
            From everyday accounts to corporate treasury, our teams work in open, welcoming spaces —
            and now you can explore them all before you ever walk in.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.l}>
                <div className="font-serif text-3xl text-ink"><CountUp value={s.v} prefix={s.p} suffix={s.s} decimals={s.dec} /></div>
                <div className="mt-1 text-xs text-mut">{s.l}</div>
              </div>
            ))}
          </div>
        </Rise>
      </div>
    </Section>
  );
}
