'use client';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { api, getToken } from '../../../lib/api';
import type { Message, Ticket } from '../../../lib/types';

export default function ChatPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const from = useSearchParams().get('agent') === '1' ? 'agent' : 'customer';
  const [loggedIn, setLoggedIn] = useState(true);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!getToken()) { setLoggedIn(false); return; }
    let stopped = false;

    async function start() {
      let lastId = 0;
      try {
        const data = await api<Ticket & { messages: Message[] }>(`/support/tickets/${ticketId}`);
        setTicket(data);
        setMessages(data.messages);
        if (data.messages.length) lastId = data.messages[data.messages.length - 1].id;
      } catch (e) { setError((e as Error).message); return; }

      while (!stopped) {
        try {
          const fresh = await api<Message[]>(`/support/tickets/${ticketId}/messages/wait?after=${lastId}`);
          if (stopped) return;
          if (fresh.length) {
            lastId = fresh[fresh.length - 1].id;
            setMessages(old => [...old, ...fresh]);
          }
        } catch {
          await new Promise(r => setTimeout(r, 2000));
        }
      }
    }

    void start();
    return () => { stopped = true; };
  }, [ticketId]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await api<Message>(`/support/tickets/${ticketId}/messages`, { method: 'POST', body: JSON.stringify({ text, from }) });
      setText('');
    } catch (e) { setError((e as Error).message); }
  }

  if (!loggedIn) return <><h1>Support chat</h1><p className="intro">Please <Link href="/login" className="accent">log in</Link> to open this chat.</p></>;

  return <><div className="eyebrow">SUPPORT SERVICE · CSR PAGE · LONG POLLING</div>
    <h1>Ticket #{ticketId}</h1>
    <p className="intro">{ticket?.subject} · you are the <b>{from}</b>. New messages appear by themselves.</p>
    <section className="panel">
      {messages.length ? <ul className="items">{messages.map(m => <li key={m.id}>
        <div><strong>{m.from === 'agent' ? 'Support agent' : 'Customer'}</strong><small>{m.text}</small></div>
        <span className="status">{new Date(m.time).toLocaleTimeString()}</span></li>)}</ul>
        : <p className="muted">No messages yet.</p>}
      <form onSubmit={send} style={{ marginTop: 20 }}>
        <label>Message<input value={text} onChange={e => setText(e.target.value)} required /></label>
        <button>Send</button></form>
    </section>{error && <p className="error" role="alert">{error}</p>}</>;
}
