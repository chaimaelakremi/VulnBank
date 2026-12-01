import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { api, money } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Card, Badge } from '@/components/ui';
import { CountUp, Reveal, Stagger, StaggerItem, Skeleton } from '@/components/motion';
import WalletCard, { CardData } from '@/components/WalletCard';
import Scene3D from '@/components/three/Scene3D';
import { IconUp, IconDown, IconBolt } from '@/components/icons';

type Account = { id: number; iban: string; balance: string };
type Tx = { id: number; counterparty: string; amount: string; note: string; created_at: string };

const GRAD = 'bg-[linear-gradient(145deg,#0c3b36,#071a2b)]';

function TrendChart({ data }: { data: number[] }) {
  const w = 520, h = 120, max = Math.max(...data, 1), min = Math.min(...data, 0);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - ((v - min) / (max - min || 1)) * (h - 20) - 10]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.35" /><stop offset="100%" stopColor="#2DD4BF" stopOpacity="0" /></linearGradient>
      </defs>
      <motion.path d={area} fill="url(#ar)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} />
      <motion.path d={line} fill="none" stroke="#2DD4BF" strokeWidth="2" strokeLinecap="round"
        initial={{ pathLength: 0 } as any} animate={{ pathLength: 1 } as any} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
    </svg>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [tx, setTx] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const a = await api.get('/api/accounts/mine');
        setAccounts(a.accounts);
        if (a.accounts[0]) { const s = await api.get(`/api/accounts/statements/${a.accounts[0].id}`); setTx(s.transactions); }
      } finally { setLoading(false); }
    })();
  }, []);

  const acct = accounts[0];
  const income = tx.filter((t) => Number(t.amount) > 0).reduce((s, t) => s + Number(t.amount), 0);
  const spend = tx.filter((t) => Number(t.amount) < 0).reduce((s, t) => s + Number(t.amount), 0);
  const balNum = Number(acct?.balance ?? 0);
  // build a plausible balance trend from the transactions
  const trend = (() => {
    let run = balNum; const out = [balNum];
    for (const t of tx) { run -= Number(t.amount); out.unshift(run); }
    return out.length > 1 ? out : [balNum * 0.9, balNum];
  })();

  const cardData: CardData | null = acct ? { id: String(acct.id), label: 'Everyday', balance: balNum, iban: acct.iban, holder: user?.full_name ?? 'Account Holder', expiry: '08/29', gradient: GRAD } : null;

  if (loading) return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <Skeleton className="aspect-[1.586] w-full" />
      <div className="space-y-4"><div className="grid gap-4 sm:grid-cols-3"><Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div><Skeleton className="h-64" /></div>
    </div>
  );

  return (
    <div>
      <Reveal>
        <header className="mb-7 flex items-end justify-between">
          <div>
            <p className="text-sm text-mut">Good to see you,</p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink">{user?.full_name}</h1>
          </div>
          {user?.role === 'admin' && <Badge tone="accent">Administrator</Badge>}
        </header>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <Reveal delay={0.05}>
          <div className="space-y-4">
            {cardData && <WalletCard card={cardData} />}
            <Card className="relative overflow-hidden p-0" hover>
              <div className="absolute left-4 top-3 z-10 text-[11px] uppercase tracking-wider text-mut-2">Virtual card · 3D</div>
              <Scene3D className="h-48 w-full" showParticles={false} />
            </Card>
          </div>
        </Reveal>

        <div className="space-y-6">
          <Stagger className="grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Total balance', value: balNum, icon: IconBolt, tone: 'accent' as const },
              { label: 'Income', value: income, icon: IconUp, tone: 'good' as const },
              { label: 'Spending', value: Math.abs(spend), icon: IconDown, tone: 'bad' as const },
            ].map((s) => (
              <StaggerItem key={s.label}>
                <Card hover className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-wider text-mut-2">{s.label}</span>
                    <Badge tone={s.tone}><s.icon width={12} height={12} /></Badge>
                  </div>
                  <div className="mt-2 font-display text-xl font-bold text-ink"><CountUp value={s.value} prefix="€" /></div>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal delay={0.1}>
            <Card className="overflow-hidden p-5">
              <div className="mb-1 flex items-center justify-between">
                <h2 className="font-display font-semibold text-ink">Balance trend</h2>
                <Badge tone="good"><IconUp width={11} height={11} /> up</Badge>
              </div>
              <TrendChart data={trend} />
            </Card>
          </Reveal>

          <Reveal delay={0.15}>
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display font-semibold text-ink">Recent transactions</h2>
                <span className="font-mono text-xs text-mut-2">{acct?.iban}</span>
              </div>
              <div className="divide-y divide-line">
                {tx.length === 0 && <p className="py-6 text-center text-sm text-mut">No transactions yet.</p>}
                {tx.map((t, i) => {
                  const amt = Number(t.amount);
                  return (
                    <motion.div key={t.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="group flex items-center gap-3 py-3">
                      <div className={`grid h-10 w-10 place-items-center rounded-xl transition-transform group-hover:scale-110 ${amt > 0 ? 'bg-good/10 text-good' : 'bg-white/5 text-mut'}`}>
                        {amt > 0 ? <IconDown width={16} height={16} /> : <IconUp width={16} height={16} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-ink">{t.counterparty}</div>
                        {/* transaction note (stored-XSS-adjacent sink kept as text here; XSS demo lives in Support) */}
                        <div className="truncate text-xs text-mut-2">{t.note}</div>
                      </div>
                      <div className={`font-mono text-sm font-semibold ${amt > 0 ? 'text-good' : 'text-ink'}`}>{amt > 0 ? '+' : ''}{money(amt)}</div>
                    </motion.div>
                  );
                })}
              </div>
            </Card>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
