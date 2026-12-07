import type { Coupon } from '../../lib/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// ISR: static, and Next.js builds it again at most every 300 seconds (offers change a few times a day).
export const revalidate = 300;

export default async function OffersPage() {
  let coupons: Coupon[] = [];
  try {
    // fetch directly here: the api() helper uses no-store, which would make the page SSR.
    const response = await fetch(`${API_URL}/coupons/active`);
    if (response.ok) coupons = await response.json();
  } catch { /* gateway not running: show the empty message */ }

  return <><div className="eyebrow">COUPONS SERVICE · ISR PAGE (EVERY 5 MINUTES)</div><h1>Offers</h1>
    <p className="intro">Type one of these codes on the checkout page to get a discount.</p>
    {coupons.length ? <section className="grid">{coupons.map(c => <div key={c.id} className="card">
      <span className="badge paid">{c.percent}% OFF</span><h2 style={{ margin: '14px 0 6px' }}>{c.code}</h2>
      <p className="muted">Valid until {new Date(c.expiresAt).toLocaleDateString()}</p></div>)}</section>
      : <p className="muted">No offers right now.</p>}</>;
}
