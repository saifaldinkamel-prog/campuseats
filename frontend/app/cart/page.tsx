'use client';
import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../lib/api';
import { itemImage } from '../../lib/food';
import type { Cart, Order } from '../../lib/types';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Cart>('/cart').then(setCart).catch(err => setError(err.message));
  }, []);

  async function change(id: number, quantity?: number) {
    setBusy(true);
    setError('');
    try {
      setCart(await api<Cart>('/cart/items/' + id, {
        method: quantity ? 'PATCH' : 'DELETE',
        body: quantity ? JSON.stringify({ quantity }) : undefined,
      }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = new FormData(event.currentTarget).get('address');
    setBusy(true);
    setError('');
    try {
      const order = await api<Order>('/cart/checkout', {
        method: 'POST', body: JSON.stringify({ address }),
      });
      router.push('/checkout/' + order.id);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return <>
    <p className="eyebrow">CAMPUS EATS / CART</p>
    <h1>Your cart</h1>
    {error === 'Missing token'
      ? <p className="intro">Please <Link className="accent" href="/login">log in</Link> to see your cart.</p>
      : error && <p className="error">{error}</p>}
    {!cart && !error && <p>Loading cart…</p>}
    {cart && (cart.items.length === 0 ?
      <p>Your cart is empty. <Link className="accent" href="/restaurants">Browse restaurants</Link></p> :
      <div className="two-column">
        <section className="panel"><h2>Items</h2>
          <ul className="items">{cart.items.map(item => <li key={item.itemId}>
            <div className="item-row"><img className="thumb" src={itemImage(item.name)} alt="" />
              <div><strong>{item.name}</strong><small>{item.price} EGP × {item.quantity}</small></div></div>
            <div className="actions">
              <button disabled={busy || item.quantity === 1} onClick={() => change(item.itemId, item.quantity - 1)}>−</button>
              <button disabled={busy} onClick={() => change(item.itemId, item.quantity + 1)}>+</button>
              <button className="danger" disabled={busy} onClick={() => change(item.itemId)}>Remove</button>
            </div>
          </li>)}</ul>
        </section>
        <section className="panel"><h2>Total · {cart.total} EGP</h2>
          <form onSubmit={checkout}>
            <label>Delivery address<input name="address" required placeholder="Building and gate" /></label>
            <button disabled={busy}>Checkout</button>
          </form>
        </section>
      </div>)}
  </>;
}
