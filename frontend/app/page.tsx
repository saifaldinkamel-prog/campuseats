import Link from 'next/link';
import { cuisineLook } from '../lib/food';

const SECTIONS = [
  { href: '/restaurants', icon: '🍽️', title: 'Restaurants', text: 'Browse restaurants and their menus' },
  { href: '/offers', icon: '🏷️', title: 'Offers', text: 'Discount codes you can use today' },
  { href: '/orders', icon: '📦', title: 'My Orders', text: 'Your orders and their live status' },
  { href: '/cart', icon: '🛒', title: 'Cart', text: 'Your chosen items before you order' },
  { href: '/payments', icon: '💳', title: 'Payments', text: 'Your payments and payment methods' },
  { href: '/support', icon: '💬', title: 'Support', text: 'Questions and chat with support' },
  { href: '/drivers', icon: '🛵', title: 'Drivers', text: 'The campus delivery drivers' },
  { href: '/popular', icon: '🔥', title: 'Popular', text: 'What students order the most' },
];

export default function Home() {
  return <>
    <section className="hero with-photo">
      <div>
        <span className="eyebrow">🎓 CAMPUS FOOD, DELIVERED</span>
        <h1>Hungry? Your campus food is one click away.</h1>
        <p>Order from campus restaurants, pay online, track your delivery live and chat with support, all in one place.</p>
        <div className="hero-actions">
          <Link href="/restaurants" className="btn">Order now →</Link>
          <Link href="/offers" className="btn ghost">See offers</Link>
        </div>
      </div>
      <div className="hero-photo"><img src="/food/hero.jpg" alt="Burger and fries" /></div>
    </section>

    <div className="section-title"><h2>What are you craving?</h2><Link href="/restaurants">All restaurants →</Link></div>
    <section className="restaurant-grid" style={{ marginBottom: 44 }}>
      {[['burgers', 'Burgers'], ['pizza', 'Pizza'], ['drinks', 'Drinks']].map(([slug, label]) =>
        <Link key={slug} href={`/cuisines/${slug}`} className="restaurant-card">
          <div className="restaurant-cover photo"><img src={cuisineLook(slug).image} alt={label} />
            <span className="cover-icon">{cuisineLook(slug).icon}</span></div>
          <div className="restaurant-body"><strong>{label}</strong><small>See restaurants</small></div>
        </Link>)}
    </section>

    <div className="section-title"><h2>How it works</h2></div>
    <section className="steps">
      <div className="step"><i>🍽️</i><h3>1. Choose</h3><p>Pick a restaurant and add food to your cart.</p></div>
      <div className="step"><i>💳</i><h3>2. Pay</h3><p>Pay online, with a discount code if you have one.</p></div>
      <div className="step"><i>🛵</i><h3>3. Track</h3><p>Follow your order live until it arrives.</p></div>
      <div className="step"><i>💬</i><h3>4. Get help</h3><p>Chat with support about any order.</p></div>
    </section>

    <div className="section-title"><h2>Explore CampusEats</h2></div>
    <section className="tiles">
      {SECTIONS.map(s => <Link key={s.href} href={s.href} className="tile">
        <span className="tile-icon">{s.icon}</span><h2>{s.title}</h2><p>{s.text}</p><b>Open →</b>
      </Link>)}
    </section>
  </>;
}
