import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, Badge, Spinner } from '@/components/ui';
import { Reveal, Stagger, StaggerItem } from '@/components/motion';

type Sol = { key: string; name: string; endpoint: string; payload: string; proves: string; fix: string };

export default function Solutions() {
  const [sols, setSols] = useState<Sol[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/api/solutions').then((r) => { setSols(r.solutions); setLoading(false); }); }, []);
  if (loading) return <div className="grid h-96 place-items-center"><Spinner /></div>;

  return (
    <div className="mx-auto max-w-4xl">
      <Reveal>
        <div className="mb-7">
          <Badge tone="bad">private cheat-sheet</Badge>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">Attack &amp; fix reference</h1>
          <p className="mt-1 text-sm text-mut">Per vulnerability: endpoint, ready-to-paste payload, what it proves, and the one-line fix. Toggle each flag in Admin to switch insecure ↔ fixed.</p>
        </div>
      </Reveal>
      <Stagger className="space-y-3" gap={0.04}>
        {sols.map((s, i) => (
          <StaggerItem key={i}>
            <Card hover className="p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-semibold text-ink">{i + 1}. {s.name}</h2>
                <Badge tone="accent">{s.key}</Badge>
              </div>
              <div className="mt-2 grid gap-2 text-sm md:grid-cols-[110px_1fr]">
                <span className="text-mut-2">Endpoint</span><code className="font-mono text-xs text-electric">{s.endpoint}</code>
                <span className="text-mut-2">Payload</span><code className="block whitespace-pre-wrap break-all rounded-lg bg-black/40 p-2 font-mono text-xs text-ink/90">{s.payload}</code>
                <span className="text-mut-2">Proves</span><span className="text-ink/90">{s.proves}</span>
                <span className="text-mut-2">Fix</span><span className="text-good">{s.fix}</span>
              </div>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
}
