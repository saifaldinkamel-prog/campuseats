import Link from 'next/link';
import { cuisineLook } from '../../lib/food';

type Restaurant = { id: number; name: string; cuisine: string; isOpen: boolean; imageUrl: string };

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// ISR: the page is static, and Next.js rebuilds it at most every 60 seconds.
export const revalidate = 60;

async function getRestaurants(): Promise<Restaurant[]> {
  try {
    // fetch directly (not the api() helper, which uses no-store and would make this SSR).
    const res = await fetch(`${API_URL}/menu/restaurants`, { next: { revalidate: 60 } });
    return res.ok ? await res.json() : [];
  } catch {
    return []; // gateway not reachable during the build
  }
}

export default async function RestaurantsPage() {
  const restaurants = await getRestaurants();
  const cuisines = [...new Set(restaurants.map(r => r.cuisine))];
  return <><div className="eyebrow">ISR · REVALIDATE EVERY 60 S · GET /menu/restaurants</div><h1>Restaurants</h1>
    <p className="intro">All campus restaurants. Built once, then refreshed in the background every 60 seconds.</p>
    {cuisines.length > 0 && <div className="chips">
      {cuisines.map(c => <Link key={c} href={`/cuisines/${c}`}>{cuisineLook(c).icon} {c}</Link>)}
      <Link href="/popular">🔥 Popular</Link>
    </div>}
    {restaurants.length ? <section className="restaurant-grid">{restaurants.map(r => {
      const look = cuisineLook(r.cuisine);
      return <Link key={r.id} href={`/restaurants/${r.id}`} className="restaurant-card">
        <div className="restaurant-cover photo"><img src={look.image} alt={r.name} />
          <span className={r.isOpen ? 'badge paid' : 'badge'}>{r.isOpen ? '● Open' : 'Closed'}</span>
          <span className="cover-icon">{look.icon}</span></div>
        <div className="restaurant-body"><strong>{r.name}</strong><small>{r.cuisine}</small></div>
      </Link>;
    })}</section>
      : <p className="muted">No restaurants found.</p>}</>;
}
