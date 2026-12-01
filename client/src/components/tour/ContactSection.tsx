import { useState } from 'react';
import { Section, Rise, GlassCard, MagneticButton } from '@/components/landing/kit';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

const DETAILS = [
  { icon: MapPin, label: 'Head office', value: '1 Colonnade Plaza, City Centre' },
  { icon: Phone, label: 'Phone', value: '+1 (555) 020-1897' },
  { icon: Mail, label: 'Email', value: 'hello@vulnbank.local' },
  { icon: Clock, label: 'Hours', value: 'Mon–Fri 9:00–17:30 · ATMs 24/7' },
];

export default function ContactSection() {
  const [sent, setSent] = useState(false);
  return (
    <Section id="contact" className="mt-28">
      <div className="grid gap-8 md:grid-cols-2">
        <Rise>
          <span className="text-xs font-semibold uppercase tracking-[.2em] text-teal">Contact us</span>
          <h2 className="mt-3 font-serif text-4xl leading-tight text-ink md:text-5xl">Come in, or reach out.</h2>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-mut">Book a visit, ask a question, or start the conversation online. Our team replies within one business day.</p>
          <div className="mt-8 space-y-4">
            {DETAILS.map((d) => (
              <div key={d.label} className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal/15 text-teal"><d.icon size={18} /></div>
                <div><div className="text-xs uppercase tracking-wider text-mut-2">{d.label}</div><div className="text-sm text-ink">{d.value}</div></div>
              </div>
            ))}
          </div>
        </Rise>

        <Rise>
          <GlassCard className="p-6 md:p-7" hover={false}>
            {sent ? (
              <div className="grid h-full min-h-[300px] place-items-center text-center">
                <div>
                  <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-good/15 text-good">✓</div>
                  <h3 className="font-serif text-2xl text-ink">Thank you</h3>
                  <p className="mt-1 text-sm text-mut">We’ve received your message (demo — nothing was sent).</p>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block"><span className="mb-1.5 block text-[13px] font-medium text-mut">Name</span>
                    <input required className="w-full rounded-xl border border-line bg-black/30 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-teal/60" placeholder="Jane Doe" /></label>
                  <label className="block"><span className="mb-1.5 block text-[13px] font-medium text-mut">Email</span>
                    <input required type="email" className="w-full rounded-xl border border-line bg-black/30 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-teal/60" placeholder="you@email.com" /></label>
                </div>
                <label className="block"><span className="mb-1.5 block text-[13px] font-medium text-mut">Topic</span>
                  <select className="w-full rounded-xl border border-line bg-black/30 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-teal/60">
                    <option className="bg-surface">Open an account</option><option className="bg-surface">Business banking</option><option className="bg-surface">Book a branch visit</option><option className="bg-surface">Something else</option>
                  </select></label>
                <label className="block"><span className="mb-1.5 block text-[13px] font-medium text-mut">Message</span>
                  <textarea rows={4} className="w-full rounded-xl border border-line bg-black/30 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-teal/60" placeholder="How can we help?" /></label>
                <MagneticButton>Send message</MagneticButton>
              </form>
            )}
          </GlassCard>
        </Rise>
      </div>
    </Section>
  );
}
