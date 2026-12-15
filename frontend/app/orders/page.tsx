import Link from 'next/link';
import { cookies } from 'next/headers';
import { api } from '../../lib/api';
import type { Order } from '../../lib/types';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const token = (await cookies()).get('token')?.value;
  if (!token) return <Link className="btn" href="/login">Log in to view your orders</Link>;
  let orders: Order[];
  try {
    orders = await api<Order[]>('/orders/mine', {}, token);
  } catch (err) {
    return <p className="error">{(err as Error).message}</p>;
  }
  return <>
    <p className="eyebrow">ORDER HISTORY</p>
    <h1>My orders</h1>
    <p className="intro"><Link className="accent" href="/orders/guide">Status guide</Link> · <Link href="/popular">Popular items</Link></p>
    {!orders.length && <p>No orders yet.</p>}
    <div className="grid">{orders.map(order => <section key={order.id} className="card">
      <div className="section-head"><h2>Order #{order.id}</h2><span className="badge">{order.status.replaceAll('_', ' ')}</span></div>
      <p>{order.items.map(item => item.quantity + ' × ' + item.name).join(', ')}</p>
      <p>{order.total} EGP · {order.address}</p>
      <div className="actions"><Link className="btn" href={'/orders/' + order.id + '/track'}>Track order</Link>
        <Link className="btn secondary" href={'/delivery/' + order.id}>🛵 Delivery</Link></div>
    </section>)}</div>
  </>;
}
