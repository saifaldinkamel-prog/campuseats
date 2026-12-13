import Link from 'next/link';

type Restaurant = { id: number; name: string; cuisine: string; isOpen: boolean; imageUrl: string };

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// SSG: one page per cuisine, built once at npm run build.
export async function generateStaticParams() {
  try {
    const res = await fetch(`${API_URL}/menu/cuisines`, { cache: 'force-cache' });
    const cuisines: string[] = res.ok ? await res.json() : [];
    return cuisines.map(slug => ({ slug }));
  } catch {
    return []; // gateway not reachable during the build
  }
}

export default async function CuisinePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let restaurants: Restaurant[] = [];
  try {
    const res = await fetch(`${API_URL}/menu/cuisines/${slug}`, { cache: 'force-cache' });
    if (res.ok) restaurants = await res.json();
  } catch { /* keep the empty list */ }

  return <><div className="eyebrow">SSG · generateStaticParams FROM /menu/cuisines</div><h1>{slug}</h1>
    <p className="intro">Restaurants that serve {slug}. This page was built once at build time.</p>
    <section className="panel">
      {restaurants.length ? <ul className="items">{restaurants.map(r => <li key={r.id}>
        <div><strong><Link href={`/restaurants/${r.id}`}>{r.name}</Link></strong><small>{r.cuisine}</small></div>
        <span className={r.isOpen ? 'badge paid' : 'badge'}>{r.isOpen ? 'Open' : 'Closed'}</span></li>)}</ul>
        : <p className="muted">No restaurants for this cuisine.</p>}
    </section></>;
}
