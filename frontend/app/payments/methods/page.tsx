const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

type Method = { id: number; name: string; description: string };

// SSG: fixed information, fetched ONCE at `npm run build` (force-cache).
// fetch directly here: the api() helper uses no-store, which would make the page SSR.
export default async function PaymentMethodsPage() {
  let methods: Method[] = [];
  try {
    const response = await fetch(`${API_URL}/payments/methods`, { cache: 'force-cache' });
    if (response.ok) methods = await response.json();
  } catch { /* gateway not running at build time */ }

  return <><div className="eyebrow">PAYMENTS SERVICE · SSG PAGE</div><h1>Payment methods</h1>
    <p className="intro">This page was built once, at build time.</p>
    {methods.length ? <section className="grid">{methods.map(m => <div key={m.id} className="card">
      <h2>{m.name}</h2><p className="muted">{m.description}</p></div>)}</section>
      : <p className="error">Payment methods were not available when this page was built.</p>}</>;
}
