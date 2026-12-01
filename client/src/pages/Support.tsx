import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, Button, Field, TextArea, Badge, Spinner } from '@/components/ui';
import { Reveal } from '@/components/motion';
import { motion } from 'motion/react';

type Ticket = { id: number; subject: string; status: string; email?: string };
type Reply = { id: number; author: string; body_html: string; created_at: string };

export default function Support() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadTickets() { const r = await api.get('/api/tickets'); setTickets(r.tickets); setLoading(false); return r.tickets; }
  async function openTicket(id: number) { setActive(id); const r = await api.get(`/api/tickets/${id}`); setReplies(r.replies); }
  useEffect(() => { loadTickets().then((t) => t[0] && openTicket(t[0].id)); }, []);

  async function newTicket(e: React.FormEvent) {
    e.preventDefault(); if (!subject) return;
    const r = await api.post('/api/tickets', { subject }); setSubject('');
    const list = await loadTickets(); openTicket(r.id ?? list[0].id);
  }
  async function sendReply(e: React.FormEvent) {
    e.preventDefault(); if (!body || !active) return;
    await api.post(`/api/tickets/${active}/reply`, { body_html: body }); setBody('');
    openTicket(active);
  }

  if (loading) return <div className="grid h-96 place-items-center"><Spinner /></div>;

  return (
    <div>
      <Reveal>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Support</h1>
        <p className="mb-7 mt-1 text-sm text-mut">Message our team. Replies render as rich HTML.</p>
      </Reveal>

      <div className="grid gap-4 md:grid-cols-[300px_1fr]">
        <Reveal delay={0.05}>
          <div className="space-y-3">
            <Card className="p-3">
              <form onSubmit={newTicket} className="space-y-2">
                <Field placeholder="New ticket subject…" value={subject} onChange={(e) => setSubject(e.target.value)} />
                <Button variant="outline" className="w-full">Open ticket</Button>
              </form>
            </Card>
            <div className="space-y-1.5">
              {tickets.map((t) => (
                <motion.button key={t.id} onClick={() => openTicket(t.id)} whileHover={{ x: 3 }}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${active === t.id ? 'border-teal/40 bg-teal/[0.06]' : 'border-line bg-white/[0.02] hover:bg-white/[0.04]'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-ink">{t.subject}</span>
                    <Badge tone={t.status === 'open' ? 'good' : t.status === 'closed' ? 'muted' : 'warn'}>{t.status}</Badge>
                  </div>
                  <div className="mt-0.5 text-xs text-mut-2">#{t.id}{t.email ? ` · ${t.email}` : ''}</div>
                </motion.button>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <Card className="flex min-h-[440px] flex-col p-5">
            {active ? (
              <>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display font-semibold text-ink">Ticket #{active}</h2>
                  <Badge tone="warn">lab: stored XSS</Badge>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto">
                  {replies.map((r, i) => (
                    <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      className="rounded-xl border border-line bg-black/20 p-3">
                      <div className="mb-1 flex items-center justify-between text-xs text-mut-2">
                        <span className="font-medium text-ink/80">{r.author}</span>
                        <span>{new Date(r.created_at).toLocaleString()}</span>
                      </div>
                      {/* INSECURE SINK: reply body rendered as raw HTML (stored XSS when flag OFF). Preserved by design. */}
                      <div className="text-sm text-ink/90" dangerouslySetInnerHTML={{ __html: r.body_html }} />
                    </motion.div>
                  ))}
                </div>
                <form onSubmit={sendReply} className="mt-4 space-y-2 border-t border-line pt-4">
                  <TextArea rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Type a reply (HTML allowed in insecure mode)…" />
                  <div className="flex justify-end"><Button>Send reply</Button></div>
                </form>
              </>
            ) : <p className="m-auto text-sm text-mut">Select a ticket.</p>}
          </Card>
        </Reveal>
      </div>
    </div>
  );
}
