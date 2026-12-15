import { itemImage } from '../../lib/food';

export const revalidate = 120;
type Item = { itemId: number; name: string; count: number };

export default async function PopularPage() {
  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + '/orders/popular', { next: { revalidate: 120 } });
  if (!response.ok) throw new Error('Cannot load popular items');
  const items: Item[] = await response.json();
  return <>
    <p className="eyebrow">CAMPUS FAVOURITES</p>
    <h1>Popular items</h1>
    <section className="panel">
      {!items.length && <p>No orders yet.</p>}
      <ol className="items">{items.map((item, index) => <li key={item.itemId}>
        <div className="item-row"><img className="thumb" src={itemImage(item.name)} alt="" /><strong>{index + 1}. {item.name}</strong></div>
        <span className="badge">{item.count} {item.count === 1 ? 'order' : 'orders'}</span>
      </li>)}</ol>
    </section>
  </>;
}
