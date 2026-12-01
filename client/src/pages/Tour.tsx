import { useCallback, useState } from 'react';
import { LabBanner } from '@/components/Layout';
import Navbar from '@/components/tour/Navbar';
import Environment from '@/components/tour/Environment';
import { LOCATIONS } from '@/components/tour/data';

// The whole homepage IS the immersive bank environment — one spatial screen,
// no stacked cards/sections. You look around, walk between spaces, and click
// objects to reveal details in-place.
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
    <div className="flex h-[100svh] flex-col overflow-hidden">
      <LabBanner />
      <div className="relative flex-1 overflow-hidden">
        <Navbar />
        <Environment currentId={currentId} goTo={goTo} back={back} canBack={history.length > 0} />
      </div>
    </div>
  );
}
