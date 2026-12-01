import { Section, Rise, GlassCard } from '@/components/landing/kit';
import { User, Briefcase, Headphones, ArrowUpRight } from 'lucide-react';

const SERVICES = [
  { icon: User, title: 'Personal Banking', body: 'Current and savings accounts, cards, mortgages and everyday payments — simple, instant and transparent.', items: ['Accounts & cards', 'Mortgages & loans', 'Instant transfers'] },
  { icon: Briefcase, title: 'Business Banking', body: 'Treasury, lending and cash-management for companies of every size, with a dedicated relationship manager.', items: ['Corporate accounts', 'Lending & treasury', 'Multi-user controls'] },
  { icon: Headphones, title: 'Customer Support', body: 'Real humans, in-branch and online, 24/7 — plus self-service ATMs and a concierge at every entrance.', items: ['24/7 assistance', 'In-branch advisors', 'Self-service ATMs'] },
];

export default function BankingServices() {
  return (
    <Section id="services" className="mt-28">
      <Rise><span className="text-xs font-semibold uppercase tracking-[.2em] text-teal">Banking services</span></Rise>
      <Rise><h2 className="mb-10 mt-3 max-w-2xl font-serif text-4xl leading-tight text-ink md:text-6xl">Everything you need, under one roof.</h2></Rise>
      <div className="grid gap-5 md:grid-cols-3">
        {SERVICES.map((s) => (
          <Rise key={s.title}>
            <GlassCard className="flex h-full flex-col p-6">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal/15 text-teal"><s.icon size={22} /></div>
              <h3 className="mt-5 font-serif text-2xl text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-6 text-mut">{s.body}</p>
              <ul className="mt-4 space-y-2">
                {s.items.map((it) => <li key={it} className="flex items-center gap-2 text-sm text-ink/85"><span className="h-1.5 w-1.5 rounded-full bg-teal" />{it}</li>)}
              </ul>
              <a href="#tour" className="ul-anim mt-5 inline-flex items-center gap-1 text-sm font-medium text-teal">See it on the tour <ArrowUpRight size={15} /></a>
            </GlassCard>
          </Rise>
        ))}
      </div>
    </Section>
  );
}
