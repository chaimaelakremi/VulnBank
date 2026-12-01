import { useEffect, useState } from 'react';
import { api, money } from '@/lib/api';
import { Card, Field, Badge } from '@/components/ui';
import { Reveal, Skeleton } from '@/components/motion';
import { motion } from 'motion/react';

type Tx = { id: number; counterparty: string; amount: string; note: string; created_at: string };

export default function Statements() {
  const [acctId, setAcctId] = useState<number | null>(null);
  const [tx, setTx] = useState<Tx[]>([]);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Tx[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [lookupId, setLookupId] = useState('');

  useEffect(() => {
    api.get('/api/accounts/mine').then(async (r) => {
      const id = r.accounts[0]?.id; setAcctId(id);
      if (id) { const s = await api.get(`/api/accounts/statements/${id}`); setTx(s.transactions); }
      setLoading(false);
    });
  }, []);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    const r = await api.get(`/api/transactions/search?q=${encodeURIComponent(q)}`);
    setResults(r.results);
  }
  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    try { const s = await api.get(`/api/accounts/statements/${lookupId}`); setTx(s.transactions); setAcctId(Number(lookupId)); setResults(null); }
    catch (err: any) { alert(err.message); }
  }

  const list = results ?? tx;
  return (
    <div>
      <Reveal>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Statements</h1>
        <p className="mb-7 mt-1 text-sm text-mut">Search and review your account activity.</p>
      </Reveal>

      <Reveal delay={0.05}>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-4">
            <form onSubmit={search} className="flex items-end gap-2">
              <div className="flex-1"><Field label="Search notes / counterparty" value={q} onChange={(e) => setQ(e.target.value)} placeholder="salary, spotify…" /></div>
              <button className="rounded-xl bg-gradient-to-b from-teal to-teal-deep px-4 py-2.5 text-sm font-semibold text-[#04120f] shadow-glow">Search</button>
            </form>
            {results && <p className="mt-2 text-xs text-mut-2">{results.length} result(s). <button onClick={() => setResults(null)} className="ul-anim text-teal">clear</button></p>}
          </Card>
          <Card className="p-4">
            <form onSubmit={lookup} className="flex items-end gap-2">
              <div className="flex-1"><Field label="Open statement by account ID" value={lookupId} onChange={(e) => setLookupId(e.target.value)} placeholder="e.g. 1" hint="Used for the IDOR demo." /></div>
              <button className="glass rounded-xl px-4 py-2.5 text-sm font-semibold text-ink">Open</button>
            </form>
          </Card>
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <Card className="mt-4 overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="font-display font-semibold text-ink">Account #{acctId} activity</h2>
            <Badge tone="warn">lab: SQLi + IDOR</Badge>
          </div>
          <div className="divide-y divide-line">
            {loading && [0, 1, 2].map((i) => <div key={i} className="px-5 py-3"><Skeleton className="h-8" /></div>)}
            {!loading && list.length === 0 && <p className="py-8 text-center text-sm text-mut">Nothing to show.</p>}
            {list.map((t, i) => {
              const amt = Number(t.amount);
              return (
                <motion.div key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.03]">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-ink">{t.counterparty}</div>
                    <div className="truncate text-xs text-mut-2">{t.note} · {new Date(t.created_at).toLocaleDateString()}</div>
                  </div>
                  <div className={`font-mono text-sm font-semibold ${amt > 0 ? 'text-good' : 'text-ink'}`}>{amt > 0 ? '+' : ''}{money(amt)}</div>
                </motion.div>
              );
            })}
          </div>
        </Card>
      </Reveal>
    </div>
  );
}
