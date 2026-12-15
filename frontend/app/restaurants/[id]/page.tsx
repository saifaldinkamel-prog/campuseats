import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { api } from '../../../lib/api';
import { cuisineLook, itemImage } from '../../../lib/food';
type Item = { id: number; restaurantId: number; name: string; price: number; available: boolean };
type Restaurant = { id: number; name: string; cuisine: string; isOpen: boolean; imageUrl: string; items: Item[] };
type Summary = { restaurantId: number; average: number; count: number };

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// SSR: rendered on every request, so prices and availability are always current.
export const dynamic = 'force-dynamic';
// Add item to cart
async function addToCart(formData: FormData) {
  'use server';

  const token = (await cookies()).get('token')?.value;

  if (!token) redirect('/login');

  const itemId = Number(formData.get('itemId'));

  await api('/cart/items', {
    method: 'POST',
    body: JSON.stringify({
      itemId,
      quantity: 1,
    }),
  }, token);

  redirect('/cart');
}
export default async function RestaurantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [restaurantRes, summaryRes] = await Promise.all([
    fetch(`${API_URL}/menu/restaurants/${id}`, { cache: 'no-store' }),
    fetch(`${API_URL}/reviews/summary/${id}`, { cache: 'no-store' }),
  ]);
  if (!restaurantRes.ok) notFound();
  const restaurant: Restaurant = await restaurantRes.json();
  const summary: Summary | null = summaryRes.ok ? await summaryRes.json() : null;

  const look = cuisineLook(restaurant.cuisine);
  return <><div className="eyebrow">SSR · GET /menu/restaurants/{id} + /reviews/summary/{id}</div>
    <div className="restaurant-banner"><img src={look.image} alt={restaurant.name} />
      <div><h1>{look.icon} {restaurant.name}</h1>
        <p><span style={{ textTransform: 'capitalize' }}>{restaurant.cuisine}</span> · {restaurant.isOpen ? <span className="status online">● Open now</span> : 'Closed'}
          {summary && ` · ★ ${summary.average} (${summary.count} reviews)`}</p></div>
    </div>
    <div className="chips"><Link href={`/restaurants/${restaurant.id}/live`}>⚡ Live menu</Link><Link href={`/restaurants/${restaurant.id}/review`}>⭐ Write a review</Link></div>
    <div className="section-title"><h2>Menu</h2></div>
    {restaurant.items.length ? <section className="menu-grid">{restaurant.items.map(item =>
      <div key={item.id} className={item.available ? 'food-card' : 'food-card sold-out'}>
        <div className="food-photo"><img src={itemImage(item.name)} alt={item.name} />
          {!item.available && <span className="badge">Sold out</span>}</div>
        <div className="food-body"><strong>{item.name}</strong>
          <div className="food-foot"><span className="price">{item.price} EGP</span>
            <form action={addToCart}>
              <input type="hidden" name="itemId" value={item.id} />
              <button type="submit" disabled={!item.available || !restaurant.isOpen}>
                {!restaurant.isOpen ? 'Closed' : item.available ? '+ Add' : 'Sold out'}
              </button>
            </form></div></div>
      </div>)}</section>
      : <p className="muted">No items yet.</p>}</>;
}
