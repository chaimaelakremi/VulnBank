import { useEffect, useState } from 'react';
import { api, money } from '@/lib/api';
import { Card, Button, Field, TextArea, Badge } from '@/components/ui';
import { Reveal } from '@/components/motion';
import { IconSend } from '@/components/icons';

type Account = { id: number; iban: string; balance: string };

export default function Transfer() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [from, setFrom] = useState<number | ''>('');
  const [counterparty, setCounterparty] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get('/api/accounts/mine').then((r) => { setAccounts(r.accounts); setFrom(r.accounts[0]?.id ?? ''); }); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      const r = await api.post('/api/transactions/transfer', { from_account_id: from, counterparty, amount: Number(amount), note });
      setMsg({ ok: true, text: `Sent ${money(amount)} to ${counterparty}. New balance ${money(r.balance)}.` });
      setCounterparty(''); setAmount(''); setNote('');
      api.get('/api/accounts/mine').then((x) => setAccounts(x.accounts));
    } catch (e: any) { setMsg({ ok: false, text: e.message }); } finally { setBusy(false); }
  }

  const acct = accounts.find((a) => a.id === from);
  return (
    <div className="mx-auto max-w-2xl">
      <Reveal>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Send money</h1>
        <p className="mb-7 mt-1 text-sm text-mut">Instant SEPA transfer to any IBAN.</p>
      </Reveal>

      <Reveal delay={0.05}>
        <Card className="p-6">
          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-mut">From account</span>
              <select value={from} onChange={(e) => setFrom(Number(e.target.value))}
                className="w-full rounded-xl border border-line bg-black/30 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-teal/60">
                {accounts.map((a) => <option key={a.id} value={a.id} className="bg-surface">{a.iban} — {money(a.balance)}</option>)}
              </select>
            </label>
            <Field label="Recipient" value={counterparty} onChange={(e) => setCounterparty(e.target.value)} placeholder="Jane Doe / DE89…" />
            <Field label="Amount (EUR)" type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100.00" />
            <TextArea label="Note (optional)" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Dinner, rent, …" />
            {msg && <div className={`rounded-xl border px-3 py-2 text-sm ${msg.ok ? 'border-good/30 bg-good/10 text-good' : 'border-bad/30 bg-bad/10 text-bad'}`}>{msg.text}</div>}
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-mut">Available: <span className="font-mono font-semibold text-ink">{money(acct?.balance ?? 0)}</span></span>
              <Button disabled={busy}><IconSend width={16} height={16} /> {busy ? 'Sending…' : 'Send transfer'}</Button>
            </div>
          </form>
        </Card>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="mt-4 flex items-start gap-2 text-xs text-mut-2">
          <Badge tone="warn">lab</Badge>
          <span>This endpoint is the target for the CSRF and race-condition demos. Toggle those flags in the Admin panel.</span>
        </div>
      </Reveal>
    </div>
  );
}
