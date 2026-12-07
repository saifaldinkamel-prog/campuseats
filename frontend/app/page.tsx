import Link from 'next/link';

export default function Home() {
  return <>
    <div className="eyebrow">CS425 SERVICE-ORIENTED COMPUTING · TEAM PROJECT</div>
    <h1>Campus<span className="accent">Eats</span></h1>
    <p className="intro">Order food from campus restaurants: browse menus, add to your cart, order, pay, track the delivery live and chat with support. Every page calls only the API Gateway.</p>
    <section className="tiles">
      <Link href="/restaurants" className="tile"><span>01</span><h2>Restaurants</h2><p>Browse restaurants and their menus</p><b>Open restaurants →</b></Link>
      <Link href="/cart" className="tile"><span>02</span><h2>Cart</h2><p>Your chosen items before you order</p><b>Open cart →</b></Link>
      <Link href="/orders" className="tile"><span>03</span><h2>My Orders</h2><p>Your orders and their live status</p><b>Open orders →</b></Link>
      <Link href="/offers" className="tile"><span>04</span><h2>Offers</h2><p>Discount codes you can use today</p><b>Open offers →</b></Link>
      <Link href="/payments" className="tile"><span>05</span><h2>Payments</h2><p>Your payments and payment methods</p><b>Open payments →</b></Link>
      <Link href="/support" className="tile"><span>06</span><h2>Support</h2><p>Questions and chat with support</p><b>Open support →</b></Link>
      <Link href="/drivers" className="tile"><span>07</span><h2>Drivers</h2><p>The campus delivery drivers</p><b>Open drivers →</b></Link>
      <Link href="/login" className="tile"><span>08</span><h2>Login</h2><p>Log in or create an account</p><b>Open login →</b></Link>
    </section>
  </>;
}
