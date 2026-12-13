'use client';
import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { api, getToken } from '../../lib/api';
import type { Ticket } from '../../lib/types';

export default function SupportPage() {
  const [loggedIn, setLoggedIn] = useState(true);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [subject, setSubject] = useState('');
  const [orderId, setOrderId] = useState('');
  const [error, setError] = useState('');

  async function load() {
    try { setTickets(await api<Ticket[]>('/support/tickets/mine')); setError(''); }
    catch (e) { setError((e as Error).message); }
  }
  useEffect(() => {
    if (!getToken()) { setLoggedIn(false); return; }
    void load();
  }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const body = orderId ? { subject, orderId: Number(orderId) } : { subject };
      await api<Ticket>('/support/tickets', { method: 'POST', body: JSON.stringify(body) });
      setSubject(''); setOrderId('');
      await load();
    } catch (e) { setError((e as Error).message); }
  }

  if (!loggedIn) return <><h1>Support</h1><p className="intro">Please <Link href="/login" className="accent">log in</Link> to contact support.</p></>;

  return <><div className="eyebrow">SUPPORT SERVICE · CSR PAGE</div><h1>Support</h1>
    <p className="intro">Open a ticket and chat with our support team. <Link href="/support/faq" className="accent">Read the FAQ →</Link></p>
    <div className="two-column">
      <section className="panel"><h2>New ticket</h2><form onSubmit={create}>
        <label>Subject<input value={subject} onChange={e => setSubject(e.target.value)} placeholder="My order is late" required /></label>
        <label>Order number (optional)<input type="number" value={orderId} onChange={e => setOrderId(e.target.value)} /></label>
        <button>Open ticket</button></form>
      </section>
      <section className="panel"><h2>My tickets</h2>
        {tickets.length ? <ul className="items">{tickets.map(t => <li key={t.id}>
          <div><strong>#{t.id} · {t.subject}</strong>
            <small>{t.orderId ? `Order #${t.orderId} · ` : ''}{new Date(t.createdAt).toLocaleString()}</small></div>
          <Link href={`/support/${t.id}`} className="btn secondary">Open chat</Link></li>)}</ul>
          : <p className="muted">No tickets yet.</p>}
      </section>
    </div>{error && <p className="error" role="alert">{error}</p>}</>;
}
