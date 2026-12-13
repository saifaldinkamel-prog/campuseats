type Entry = { status: string; label: string; description: string };

export default async function GuidePage() {
  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + '/orders/meta/statuses', { cache: 'force-cache' });
  if (!response.ok) throw new Error('Cannot load the status guide');
  const steps: Entry[] = await response.json();
  return <>
    <p className="eyebrow">FROM KITCHEN TO CAMPUS</p>
    <h1>Order status guide</h1>
    <div className="grid">{steps.map(step => <section key={step.status} className="card">
      <h2 className="accent">{step.label}</h2><p>{step.description}</p>
    </section>)}</div>
  </>;
}
