import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, Button, Field, TextArea, Badge, Spinner } from '@/components/ui';
import { Reveal, Stagger, StaggerItem } from '@/components/motion';
import { motion } from 'motion/react';
import { IconShield } from '@/components/icons';

type Flag = { key: string; enabled: boolean; label: string; description: string };

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} role="switch" aria-checked={on}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-good/80' : 'bg-white/10'}`}>
      <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  );
}

export default function Admin() {
  const [flags, setFlags] = useState<Flag[]>([]);
  const [loading, setLoading] = useState(true);
  const [ping, setPing] = useState('127.0.0.1');
  const [pingOut, setPingOut] = useState('');
  const [tpl, setTpl] = useState('Report for {{ bank }} — generated {{ generated }}');
  const [tplOut, setTplOut] = useState('');
  const [url, setUrl] = useState('http://127.0.0.1:4000/api/health');
  const [ssrfOut, setSsrfOut] = useState('');

  async function load() { const r = await api.get('/api/admin/security'); setFlags(r.settings); setLoading(false); }
  useEffect(() => { load(); }, []);

  async function toggle(f: Flag) {
    setFlags((xs) => xs.map((x) => x.key === f.key ? { ...x, enabled: !x.enabled } : x));
    await api.post('/api/admin/security', { key: f.key, enabled: !f.enabled });
    if (f.key === 'jwt') await api.refreshCsrf();
  }
  async function allOff() { for (const f of flags) if (f.enabled) await api.post('/api/admin/security', { key: f.key, enabled: false }); load(); }
  async function allOn() { for (const f of flags) if (!f.enabled) await api.post('/api/admin/security', { key: f.key, enabled: true }); load(); }

  async function runPing(e: React.FormEvent) { e.preventDefault(); setPingOut('…'); try { const r = await api.post('/api/admin/diagnostics/ping', { host: ping }); setPingOut(r.output || JSON.stringify(r)); } catch (e: any) { setPingOut(e.data?.error || e.message); } }
  async function runReport(e: React.FormEvent) { e.preventDefault(); setTplOut('…'); try { const r = await api.post('/api/admin/report', { template: tpl }); setTplOut(r.html || r.error); } catch (e: any) { setTplOut(e.message); } }
  async function runSsrf(e: React.FormEvent) { e.preventDefault(); setSsrfOut('…'); try { const r = await api.post('/api/ssrf/verify-account', { url }); setSsrfOut(`[${r.status}] ${r.body}`); } catch (e: any) { setSsrfOut(e.data?.error || e.message); } }

  if (loading) return <div className="grid h-96 place-items-center"><Spinner /></div>;
  const onCount = flags.filter((f) => f.enabled).length;

  return (
    <div>
      <Reveal>
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-electric/25 to-teal/15 text-electric"><IconShield /></div>
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Security Control</h1>
              <p className="text-sm text-mut"><span className="font-mono text-teal">{onCount}/{flags.length}</span> protections enabled · changes apply live</p>
            </div>
          </div>
          <div className="flex gap-2"><Button variant="outline" magnetic={false} onClick={allOff}>All insecure</Button><Button magnetic={false} onClick={allOn}>Harden all</Button></div>
        </header>
      </Reveal>

      <Stagger className="mb-6 grid gap-3 sm:grid-cols-2" gap={0.04}>
        {flags.map((f) => (
          <StaggerItem key={f.key}>
            <Card hover className="flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><span className="font-display font-medium text-ink">{f.label}</span>
                  <Badge tone={f.enabled ? 'good' : 'bad'}>{f.enabled ? 'fixed' : 'vulnerable'}</Badge></div>
                <p className="mt-0.5 text-xs text-mut-2">{f.description}</p>
              </div>
              <Toggle on={f.enabled} onChange={() => toggle(f)} />
            </Card>
          </StaggerItem>
        ))}
      </Stagger>

      <Reveal>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="p-4">
            <h3 className="mb-2 font-display font-semibold text-ink">Server diagnostics</h3>
            <form onSubmit={runPing} className="space-y-2">
              <Field value={ping} onChange={(e) => setPing(e.target.value)} placeholder="127.0.0.1" />
              <Button variant="outline" magnetic={false} className="w-full">Ping host</Button>
            </form>
            {pingOut && <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-black/40 p-2 font-mono text-[11px] text-good">{pingOut}</pre>}
            <p className="mt-1 text-[11px] text-mut-2">lab: command injection</p>
          </Card>

          <Card className="p-4">
            <h3 className="mb-2 font-display font-semibold text-ink">Report generator</h3>
            <form onSubmit={runReport} className="space-y-2">
              <TextArea rows={3} value={tpl} onChange={(e) => setTpl(e.target.value)} />
              <Button variant="outline" magnetic={false} className="w-full">Render</Button>
            </form>
            {/* INSECURE SINK: rendered report HTML injected raw (SSTI output). Preserved by design. */}
            {tplOut && <div className="mt-2 max-h-40 overflow-auto rounded-lg bg-black/40 p-2 text-xs text-ink" dangerouslySetInnerHTML={{ __html: tplOut }} />}
            <p className="mt-1 text-[11px] text-mut-2">lab: SSTI → RCE</p>
          </Card>

          <Card className="p-4">
            <h3 className="mb-2 font-display font-semibold text-ink">Verify external account</h3>
            <form onSubmit={runSsrf} className="space-y-2">
              <Field value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
              <Button variant="outline" magnetic={false} className="w-full">Fetch URL</Button>
            </form>
            {ssrfOut && <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-black/40 p-2 font-mono text-[11px] text-mut">{ssrfOut}</pre>}
            <p className="mt-1 text-[11px] text-mut-2">lab: SSRF</p>
          </Card>
        </div>
      </Reveal>

      <p className="mt-6 text-xs text-mut-2">Your private attack cheat-sheet lives at <a href="/solutions" className="ul-anim text-teal">/solutions</a> (not linked in the menu).</p>
    </div>
  );
}
