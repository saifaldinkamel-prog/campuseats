const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

type Faq = { id: number; question: string; answer: string };

export default async function FaqPage() {
  let faq: Faq[] = [];
  try {
    const response = await fetch(`${API_URL}/support/faq`, { cache: 'force-cache' });
    if (response.ok) faq = await response.json();
  } catch {}

  return <><div className="eyebrow">SUPPORT SERVICE · SSG PAGE</div><h1>FAQ</h1>
    <p className="intro">This page was built once, at build time.</p>
    {faq.length ? <section className="panel"><ul className="items">{faq.map(f => <li key={f.id}>
      <div><strong>{f.question}</strong><small>{f.answer}</small></div></li>)}</ul></section>
      : <p className="error">The FAQ was not available when this page was built.</p>}</>;
}
