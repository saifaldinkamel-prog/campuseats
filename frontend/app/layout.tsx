import Link from 'next/link';
import NavAuth from '../components/NavAuth';
import './globals.css';

// Site-wide metadata (Week 4): used as the <title> and description of every page.
export const metadata = {
  title: 'CampusEats | Campus food ordering & delivery',
  description: 'Order food from campus restaurants, pay, track your delivery live and chat with support.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en"><body>
      <header className="topbar"><Link href="/" className="brand">CampusEats <span>CS425</span></Link>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/restaurants">Restaurants</Link>
          <Link href="/cart">Cart</Link>
          <Link href="/orders">My Orders</Link>
          <Link href="/offers">Offers</Link>
          <Link href="/payments">Payments</Link>
          <Link href="/support">Support</Link>
          <Link href="/drivers">Drivers</Link>
          <NavAuth />
        </nav>
      </header>
      <main className="container">{children}</main>
      <footer>Next.js :3000 → API Gateway :4000 → Auth, Menu, Reviews, Cart, Orders, Payments, Coupons, Delivery, Support</footer>
    </body></html>
  );
}
