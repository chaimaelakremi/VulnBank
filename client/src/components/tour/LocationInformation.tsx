import { Section, Rise, GlassCard } from '@/components/landing/kit';
import { LOCATIONS } from './data';
import { Wifi, Car, Coffee, Accessibility, ShieldCheck, Clock } from 'lucide-react';

const FACILITIES = [
  { icon: Wifi, label: 'Free Wi-Fi' },
  { icon: Car, label: 'On-site parking' },
  { icon: Coffee, label: 'Refreshments' },
  { icon: Accessibility, label: 'Step-free access' },
  { icon: ShieldCheck, label: '24/7 security' },
  { icon: Clock, label: 'Extended hours' },
];

// "Our Departments" + "Facilities" — information about the spaces you can tour.
export default function LocationInformation({ onJump }: { onJump?: (id: string) => void }) {
  return (
    <Section id="departments" className="mt-28">
      <Rise><span className="text-xs font-semibold uppercase tracking-[.2em] text-teal">Our departments</span></Rise>
      <Rise><h2 className="mb-10 mt-3 max-w-2xl font-serif text-4xl leading-tight text-ink md:text-6xl">Ten spaces, one seamless branch.</h2></Rise>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LOCATIONS.map((l) => (
          <Rise key={l.id}>
            <a href="#tour" onClick={() => onJump?.(l.id)}
              className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-3 transition-colors hover:border-teal/40 hover:bg-white/[0.04]">
              <img src={l.image} alt={l.name} className="h-16 w-20 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold text-ink">{l.name}</div>
                <div className="truncate text-xs text-mut">{l.short}</div>
              </div>
            </a>
          </Rise>
        ))}
      </div>

      {/* Facilities */}
      <Rise>
        <GlassCard className="mt-8 p-6 md:p-8" hover={false}>
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-serif text-2xl text-ink">Facilities</h3>
            <span className="text-xs text-mut-2">Available at every branch</span>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {FACILITIES.map((f) => (
              <div key={f.label} className="flex flex-col items-center gap-2 rounded-xl border border-white/8 bg-white/[0.02] p-4 text-center">
                <f.icon size={22} className="text-teal" />
                <span className="text-xs font-medium text-ink/85">{f.label}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </Rise>
    </Section>
  );
}
