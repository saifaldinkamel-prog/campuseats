import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { api } from '../../../lib/api';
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

  return <><div className="eyebrow">SSR · GET /menu/restaurants/{id} + /reviews/summary/{id}</div>
    <h1>{restaurant.name}</h1>
    <p className="intro">{restaurant.cuisine} · {restaurant.isOpen ? 'Open now' : 'Closed'}
      {summary && ` · ★ ${summary.average} (${summary.count} reviews)`}</p>
    <p><Link href={`/restaurants/${restaurant.id}/live`}>Live menu</Link> · <Link href={`/restaurants/${restaurant.id}/review`}>Write a review</Link></p>
    <section className="panel"><h2>Menu</h2>
      {restaurant.items.length ? <ul className="items">{restaurant.items.map(item => <li key={item.id}>
        <div><strong>{item.name}</strong><small>#{item.id} · {item.price} EGP</small></div>
       <form action={addToCart}>
  <input type="hidden" name="itemId" value={item.id} />

  <button
    type="submit"
    disabled={!item.available || !restaurant.isOpen}
  >
    {!restaurant.isOpen
      ? 'Closed'
      : item.available
      ? 'Add to Cart'
      : 'Sold out'}
  </button>
</form>
</li>)}</ul>
        : <p className="muted">No items yet.</p>}
    </section></>;
}
