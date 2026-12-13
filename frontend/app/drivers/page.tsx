import type { Driver } from '../../lib/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const revalidate = 120;

export default async function DriversPage() {
  let drivers: Driver[] = [];
  try {
    const response = await fetch(`${API_URL}/delivery/drivers`);
    if (response.ok) drivers = await response.json();
  } catch {}

  return <><div className="eyebrow">DELIVERY SERVICE · ISR PAGE (EVERY 2 MINUTES)</div><h1>Drivers</h1>
    <p className="intro">Our campus delivery drivers and their ratings.</p>
    {drivers.length ? <section className="grid">{drivers.map(d => <div key={d.id} className="card">
      <span className={`badge ${d.available ? 'paid' : ''}`}>{d.available ? 'available' : 'busy'}</span>
      <h2 style={{ margin: '14px 0 6px' }}>{d.name}</h2>
      <p className="muted">Rating {d.rating} · {d.phone}</p></div>)}</section>
      : <p className="muted">No drivers to show.</p>}</>;
}
