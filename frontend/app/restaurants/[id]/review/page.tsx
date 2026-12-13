'use client';
import { FormEvent, use, useState } from 'react';
import Link from 'next/link';
import { api } from '../../../../lib/api';

// The login page saves the JWT; we send it to the gateway as Bearer token.
function getToken() {
  return typeof window === 'undefined' ? null : localStorage.getItem('token');
}

// CSR: an interactive form that needs a login. POST /reviews through the gateway.
export default function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const token = getToken();
    if (!token) { setError('Please log in first.'); setBusy(false); return; }
    try {
      await api('/reviews', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ restaurantId: Number(id), rating: Number(rating), comment }),
      });
      setMessage('Thank you! Your review was saved.'); setComment('');
    } catch (e) {
      setError((e as Error).message); // e.g. 403: You can only review restaurants you ordered from
    } finally { setBusy(false); }
  }

  return <><div className="eyebrow">CSR · POST /reviews · LOGIN NEEDED</div><h1>Write a review</h1>
    <p className="intro">You can only review a restaurant after you received an order from it.</p>
    <section className="panel"><form onSubmit={submit}>
      <label>Rating<select value={rating} onChange={e => setRating(e.target.value)}>
        {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}</select></label>
      <label>Comment<textarea required value={comment} onChange={e => setComment(e.target.value)} placeholder="How was the food?" /></label>
      <button disabled={busy}>{busy ? 'Sending...' : 'Send review'}</button></form>
      {message && <p>{message} <Link href={`/restaurants/${id}`}>Back to the restaurant</Link></p>}
    </section>{error && <p className="error" role="alert">{error}</p>}</>;
}
