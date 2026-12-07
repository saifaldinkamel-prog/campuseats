import Link from 'next/link';
import { cookies } from 'next/headers';
import { api } from '../../lib/api';
import type { Payment } from '../../lib/types';

// SSR: personal and always fresh, so it is built on the server for every request.
export const dynamic = 'force-dynamic';

export default async function PaymentsPage() {
  const token = (await cookies()).get('token')?.value;
  if (!token) return <><h1>My payments</h1><p className="intro">Please <Link href="/login" className="accent">log in</Link> to see your payments.</p></>;

  let payments: Payment[] = [];
  let error = '';
  try { payments = await api<Payment[]>('/payments/mine', undefined, token); }
  catch (e) { error = (e as Error).message; }

  return <><div className="eyebrow">PAYMENTS SERVICE · SSR PAGE</div><h1>My payments</h1>
    <p className="intro">Rendered on the server with your login cookie. Refresh after the provider confirms a payment. <Link href="/payments/methods" className="accent">Payment methods →</Link></p>
    <section className="panel">
      {payments.length ? <ul className="items">{payments.map(p => <li key={p.id}>
        <div><strong>Payment #{p.id} · order #{p.orderId}</strong>
          <small>{p.amount} EGP{p.couponCode ? ` - ${p.discount} EGP (${p.couponCode})` : ''} = {p.finalAmount} EGP · {new Date(p.createdAt).toLocaleString()}</small></div>
        <span className={`badge ${p.status}`}>{p.status}</span></li>)}</ul>
        : <p className="muted">{error ? 'Could not load payments.' : 'No payments yet.'}</p>}
    </section>{error && <p className="error" role="alert">{error}</p>}</>;
}
