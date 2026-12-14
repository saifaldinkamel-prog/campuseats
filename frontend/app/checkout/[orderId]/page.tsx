'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { api, getToken } from '../../../lib/api';
import type { Payment } from '../../../lib/types';

type Preview = { orderId: number; total: number; discount: number; finalAmount: number };

// CSR: interactive (coupon box, Pay button) and needs login, so it runs in the browser.
export default function CheckoutPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [loggedIn, setLoggedIn] = useState(true);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState('');
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // GET /payments/preview/:orderId?coupon=CODE (payments asks orders + coupons).
  async function load(code: string) {
    try {
      const query = code ? `?coupon=${encodeURIComponent(code)}` : '';
      setPreview(await api<Preview>(`/payments/preview/${orderId}${query}`));
      setApplied(code); setError('');
    } catch (e) { setError((e as Error).message); }
  }
  useEffect(() => {
    if (!getToken()) { setLoggedIn(false); return; }
    void load('');
  }, [orderId]);

  async function applyCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await load(coupon.trim());
  }

  // POST /payments creates a PENDING payment. The provider confirms later by webhook.
  async function pay() {
    setBusy(true);
    try {
      const body = applied ? { orderId: Number(orderId), couponCode: applied } : { orderId: Number(orderId) };
      setPayment(await api<Payment>('/payments', { method: 'POST', body: JSON.stringify(body) }));
      setError('');
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  // While the payment is pending, ask every 3 seconds if the provider confirmed it.
  useEffect(() => {
    if (payment?.status !== 'pending') return;
    const timer = setInterval(async () => {
      try {
        const mine = await api<Payment[]>('/payments/mine');
        const latest = mine.find(p => p.id === payment.id);
        if (latest && latest.status !== 'pending') setPayment(latest);
      } catch { /* try again in 3 seconds */ }
    }, 3000);
    return () => clearInterval(timer);
  }, [payment]);

  if (!loggedIn) return <><h1>Checkout</h1><p className="intro">Please <Link href="/login" className="accent">log in</Link> to pay for your order.</p></>;

  return <><div className="eyebrow">PAYMENTS SERVICE · CSR PAGE</div><h1>Checkout · order #{orderId}</h1>
    <div className="two-column">
      <section className="panel"><h2>Coupon</h2><form onSubmit={applyCoupon}>
        <label>Discount code<input value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="WELCOME10" disabled={!!payment} /></label>
        <button className="secondary" disabled={!!payment}>Apply</button></form>
        <p className="muted">See today&apos;s codes on the <Link href="/offers" className="accent">Offers</Link> page.</p>
      </section>
      <section className="panel"><h2>Summary</h2>
        {preview ? <ul className="items">
          <li><span>Order total</span><strong>{preview.total} EGP</strong></li>
          <li><span>Discount {applied && <span className="badge">{applied.toUpperCase()}</span>}</span><strong>- {preview.discount} EGP</strong></li>
          <li><span>To pay</span><strong className="accent">{preview.finalAmount} EGP</strong></li>
        </ul> : <p className="muted">Loading price...</p>}
        {payment?.status === 'pending' && <p className="note">Waiting for the payment provider... (payment #{payment.id}). This page updates by itself.</p>}
        {payment?.status === 'succeeded' && <p className="note"><b className="accent">Payment confirmed.</b> Your order is paid: see <Link href="/payments" className="accent">Payments</Link> or <Link href={`/orders/${orderId}/track`} className="accent">track your order</Link>.</p>}
        {payment?.status === 'failed' && <p className="error" role="alert">Payment failed. You can try again.</p>}
        {(!payment || payment.status === 'failed') && <button onClick={pay} disabled={busy || !preview} style={{ marginTop: 16 }}>{busy ? 'Paying...' : 'Pay'}</button>}
      </section>
    </div>{error && <p className="error" role="alert">{error}</p>}</>;
}
