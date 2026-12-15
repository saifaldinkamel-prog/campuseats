import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';
import NavAuth from '../components/NavAuth';
import './globals.css';

const font = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-main' });

// Site-wide metadata (Week 4): used as the <title> and description of every page.
export const metadata = {
  title: 'CampusEats | Campus food ordering & delivery',
  description: 'Order food from campus restaurants, pay, track your delivery live and chat with support.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={font.variable}><body>
      <div className="topbar-wrap"><header className="topbar">
        <Link href="/" className="brand"><span className="brand-icon">🍔</span><span>Campus<b>Eats</b></span></Link>
        <nav>
          <Link href="/restaurants">Restaurants</Link>
          <Link href="/offers">Offers</Link>
          <Link href="/orders">My Orders</Link>
          <Link href="/payments">Payments</Link>
          <Link href="/support">Support</Link>
          <Link href="/drivers">Drivers</Link>
          <Link href="/cart">🛒 Cart</Link>
          <NavAuth />
        </nav>
      </header></div>
      <main className="container">{children}</main>
      <footer><div>
        <span>© 2026 CampusEats</span>
        <span className="footer-links">
          <Link href="/restaurants">Restaurants</Link>
          <Link href="/offers">Offers</Link>
          <Link href="/support/faq">FAQ</Link>
          <Link href="/support">Contact support</Link>
        </span>
      </div></footer>
    </body></html>
  );
}
