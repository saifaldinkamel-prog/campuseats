'use client';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type Update = { status: string; time: string };

export default function TrackPage() {
  const { id } = useParams<{ id: string }>();
  const [updates, setUpdates] = useState<Update[]>([]);
  const [message, setMessage] = useState('Connecting…');

  useEffect(() => {
    setUpdates([]);
    const url = process.env.NEXT_PUBLIC_ORDERS_STREAM_URL;
    if (!url) {
      setMessage('Set NEXT_PUBLIC_ORDERS_STREAM_URL in the frontend.');
      return;
    }
    const stream = new EventSource(url + '/orders/' + id + '/stream');
    stream.onopen = () => setMessage('Live');
    stream.onerror = () => setMessage('Connection interrupted. Reconnecting…');
    stream.onmessage = event => {
      const update: Update = JSON.parse(event.data);
      // Reconnects send the current status again.
      setUpdates(rows => rows.at(-1)?.time === update.time && rows.at(-1)?.status === update.status
        ? rows : [...rows, update]);
    };
    return () => stream.close();
  }, [id]);

  return <>
    <p className="eyebrow">ORDER TRACKING</p>
    <h1>Order #{id}</h1>
    <section className="panel">
      <h2 className="accent">{message}</h2>
      <ol className="items">{updates.map((row, index) => <li key={index}>
        <strong>{row.status.replaceAll('_', ' ')}</strong>
        <time dateTime={row.time}>{new Date(row.time).toLocaleTimeString()}</time>
      </li>)}</ol>
    </section>
  </>;
}
