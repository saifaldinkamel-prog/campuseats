import Link from 'next/link';
import { cookies } from 'next/headers';
import { api } from '../../../lib/api';
import type { Delivery } from '../../../lib/types';

export const dynamic = 'force-dynamic';

export default async function DeliveryPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const token = (await cookies()).get('token')?.value;
  if (!token) return <><h1>Delivery</h1><p className="intro">Please <Link href="/login" className="accent">log in</Link> to see your delivery.</p></>;

  let delivery: Delivery | null = null;
  let error = '';
  try { delivery = await api<Delivery>(`/delivery/order/${orderId}`, undefined, token); }
  catch (e) { error = (e as Error).message; }

  return <><div className="eyebrow">DELIVERY SERVICE · SSR PAGE</div><h1>Delivery · order #{orderId}</h1>
    <p className="intro">Rendered on the server on every request. Refresh to see the latest status.</p>
    {delivery ? <section className="panel"><ul className="items">
      <li><span>Status</span><span className="badge paid">{delivery.status.replace('_', ' ')}</span></li>
      <li><span>Driver</span><strong>{delivery.driverName}</strong></li>
      <li><span>Address</span><strong>{delivery.address}</strong></li>
      <li><span>Last update</span><strong>{new Date(delivery.updatedAt).toLocaleString()}</strong></li>
    </ul></section> : error === 'Delivery not found'
      ? <p className="muted">No driver yet. A driver is assigned after the order is paid.</p>
      : <p className="error" role="alert">{error}</p>}</>;
}
