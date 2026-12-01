import { useCallback, useState } from 'react';
import { LabBanner } from '@/components/Layout';
import { Section, Rise } from '@/components/landing/kit';
import Navbar from '@/components/tour/Navbar';
import HeroSection from '@/components/tour/HeroSection';
import VirtualTour from '@/components/tour/VirtualTour';
import AboutSection from '@/components/tour/AboutSection';
import BankingServices from '@/components/tour/BankingServices';
import LocationInformation from '@/components/tour/LocationInformation';
import ContactSection from '@/components/tour/ContactSection';
import Footer from '@/components/tour/Footer';
import { LOCATIONS } from '@/components/tour/data';

export default function Tour() {
  const [currentId, setCurrentId] = useState(LOCATIONS[0].id);
  const [history, setHistory] = useState<string[]>([]);

  const goTo = useCallback((id: string) => {
    setCurrentId((prev) => { if (id !== prev) setHistory((h) => [...h, prev]); return id; });
  }, []);
  const back = useCallback(() => {
    setHistory((h) => { if (!h.length) return h; setCurrentId(h[h.length - 1]); return h.slice(0, -1); });
  }, []);

  return (
    <div className="min-h-screen">
      <LabBanner />
      <Navbar />
      <HeroSection />

      <Section className="mt-20">
        <Rise><span className="text-xs font-semibold uppercase tracking-[.2em] text-teal">The virtual tour</span></Rise>
        <Rise><h2 className="mb-8 mt-3 max-w-2xl font-serif text-4xl leading-tight text-ink md:text-6xl">Step inside — click the glowing points to move.</h2></Rise>
        <VirtualTour currentId={currentId} goTo={goTo} back={back} canBack={history.length > 0} />
      </Section>

      <BankingServices />
      <LocationInformation onJump={goTo} />
      <AboutSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
