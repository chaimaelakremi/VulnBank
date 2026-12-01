import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Card, Button, Badge } from '@/components/ui';
import { Reveal } from '@/components/motion';

export default function Profile() {
  const { refresh } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [raw, setRaw] = useState('{\n  "full_name": "Alice Martin"\n}');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [upMsg, setUpMsg] = useState('');
  const file = useRef<HTMLInputElement>(null);

  async function load() { const r = await api.get('/api/profile'); setProfile(r.profile); const d = await api.get('/api/upload/mine'); setDocs(d.documents); }
  useEffect(() => { load(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    let payload: any;
    try { payload = JSON.parse(raw); } catch { setMsg({ ok: false, text: 'Invalid JSON' }); return; }
    try { const r = await api.patch('/api/profile', payload); setMsg({ ok: true, text: `Saved. Role is now "${r.profile.role}".` }); await refresh(); await load(); }
    catch (e: any) { setMsg({ ok: false, text: e.message }); }
  }
  async function upload(e: React.FormEvent) {
    e.preventDefault(); setUpMsg('');
    const f = file.current?.files?.[0]; if (!f) return;
    const fd = new FormData(); fd.append('document', f);
    try { const r = await api.postForm('/api/upload', fd); setUpMsg(`Uploaded: ${r.url || r.note}`); load(); }
    catch (e: any) { setUpMsg(e.message); }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Reveal>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Profile &amp; settings</h1>
        <p className="mb-7 mt-1 text-sm text-mut">Manage your identity and KYC documents.</p>
      </Reveal>

      <div className="grid gap-4 md:grid-cols-2">
        <Reveal delay={0.05}>
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between"><h2 className="font-display font-semibold text-ink">Account</h2>
              {profile && <Badge tone={profile.role === 'admin' ? 'accent' : 'muted'}>{profile.role}</Badge>}</div>
            {profile && (
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-mut-2">Name</dt><dd className="text-ink">{profile.full_name}</dd></div>
                <div className="flex justify-between"><dt className="text-mut-2">Email</dt><dd className="text-ink">{profile.email}</dd></div>
                <div className="flex justify-between"><dt className="text-mut-2">User ID</dt><dd className="text-ink">#{profile.id}</dd></div>
              </dl>
            )}
            <form onSubmit={save} className="mt-4 space-y-2">
              <span className="block text-[13px] font-medium text-mut">Update profile (raw JSON)</span>
              <textarea value={raw} onChange={(e) => setRaw(e.target.value)} rows={4}
                className="w-full rounded-xl border border-line bg-black/40 p-3 font-mono text-xs text-ink outline-none focus:border-teal/60" />
              {msg && <div className={`rounded-xl px-3 py-2 text-sm ${msg.ok ? 'bg-good/10 text-good' : 'bg-bad/10 text-bad'}`}>{msg.text}</div>}
              <div className="flex items-center justify-between">
                <Badge tone="warn">lab: mass assignment</Badge>
                <Button variant="outline">Save profile</Button>
              </div>
            </form>
          </Card>
        </Reveal>

        <Reveal delay={0.1}>
          <Card className="p-5">
            <h2 className="mb-3 font-display font-semibold text-ink">KYC documents</h2>
            <form onSubmit={upload} className="space-y-2">
              <input ref={file} type="file" className="block w-full text-sm text-mut file:mr-3 file:rounded-lg file:border-0 file:bg-white/5 file:px-3 file:py-2 file:text-sm file:text-ink hover:file:bg-white/10" />
              {upMsg && <div className="break-all rounded-xl bg-white/5 px-3 py-2 text-xs text-mut">{upMsg}</div>}
              <div className="flex items-center justify-between">
                <Badge tone="warn">lab: file upload</Badge>
                <Button variant="outline">Upload</Button>
              </div>
            </form>
            <div className="mt-4 space-y-1.5">
              {docs.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-xs">
                  <span className="truncate text-ink">{d.filename}</span>
                  <a href={`/uploads/${encodeURIComponent(d.filename)}`} target="_blank" className="ul-anim text-teal">open</a>
                </div>
              ))}
              {docs.length === 0 && <p className="text-xs text-mut-2">No documents uploaded.</p>}
            </div>
          </Card>
        </Reveal>
      </div>
    </div>
  );
}
