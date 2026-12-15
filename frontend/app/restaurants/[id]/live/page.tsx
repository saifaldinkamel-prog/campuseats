'use client';
import { use, useEffect, useState } from 'react';
import { api } from '../../../../lib/api';

type Item = { id: number; name: string; price: number; available: boolean };
type Restaurant = { id: number; name: string; items: Item[] };
type Availability = { isOpen: boolean; soldOut: number[]; updatedAt: string };

// CSR + HTTP short polling: ask the gateway every 5 seconds what changed.
export default function LiveMenuPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // 1. Load the menu once (tried again on the next poll if it failed).
    let menuLoaded = false;
    async function loadMenu() {
      setRestaurant(await api<Restaurant>(`/menu/restaurants/${id}`));
      menuLoaded = true;
    }

    // 2. Poll availability now, then every 5000 ms.
    async function poll() {
      try {
        if (!menuLoaded) await loadMenu();
        setAvailability(await api<Availability>(`/menu/restaurants/${id}/availability`)); setError('');
      }
      catch (e) { setError((e as Error).message); }
    }
    void poll();
    const timer = setInterval(poll, 5000);
    // 3. Stop polling when the page closes.
    return () => clearInterval(timer);
  }, [id]);

  const soldOut = availability?.soldOut ?? [];
  return <><div className="eyebrow">CSR · SHORT POLLING EVERY 5 S · GET /menu/restaurants/{id}/availability</div>
    <h1>Live menu{restaurant ? `: ${restaurant.name}` : ''}</h1>
    <p className="intro">This page refreshes by itself. Mark an item sold out from Postman and watch it turn grey.</p>
    <section className="panel">
      <div className="section-head"><h2>Menu</h2>
        {availability && <span className={availability.isOpen ? 'status online' : 'status'}>{availability.isOpen ? '● Open' : '○ Closed'}</span>}</div>
      {restaurant ? <ul className="items">{restaurant.items.map(item => {
        const isSoldOut = soldOut.includes(item.id);
        return <li key={item.id} style={{ opacity: isSoldOut ? 0.4 : 1 }}>
          <div><strong>{item.name}</strong><small>{item.price} EGP</small></div>
          {isSoldOut && <span className="badge">Sold out</span>}</li>;
      })}</ul> : <p className="muted">Loading...</p>}
      {availability && <p className="muted">Last update: {new Date(availability.updatedAt).toLocaleTimeString()}</p>}
    </section>{error && <p className="error" role="alert">{error}</p>}</>;
}
