// Smoke test: checks that every live service and the main pages answer.
// Usage (from the repo root):  node smoke-test.mjs
// No secrets needed: it only calls /health and public routes.

const services = {
  'api-gateway': 'https://cs425-gateway-ten.vercel.app',
  'auth-service': 'https://cs425-auth.vercel.app',
  'menu-service': 'https://cs425-menu-gamma.vercel.app',
  'reviews-service': 'https://cs425-reviews-kappa.vercel.app',
  'cart-service': 'https://cs425-cart.vercel.app',
  'orders-service': 'https://cs425-orders.vercel.app',
  'payments-service': 'https://cs425-payments.vercel.app',
  'coupons-service': 'https://cs425-coupons.vercel.app',
  'delivery-service': 'https://cs425-delivery.vercel.app',
  'support-service': 'https://cs425-support.vercel.app',
};
const gateway = services['api-gateway'];
const frontend = 'https://cs425-frontend-murex.vercel.app';

// [name, url, expected status]
const checks = [
  ...Object.entries(services).map(([name, url]) => [`${name} /health`, `${url}/health`, 200]),
  ['gateway: restaurants', `${gateway}/menu/restaurants`, 200],
  ['gateway: reviews summary', `${gateway}/reviews/summary/1`, 200],
  ['gateway: popular items', `${gateway}/orders/popular`, 200],
  ['gateway: payment methods', `${gateway}/payments/methods`, 200],
  ['gateway: active coupons', `${gateway}/coupons/active`, 200],
  ['gateway: drivers', `${gateway}/delivery/drivers`, 200],
  ['gateway: FAQ', `${gateway}/support/faq`, 200],
  ['gateway: my cart without login', `${gateway}/cart`, 401],
  ['gateway: my tickets without login', `${gateway}/support/tickets/mine`, 401],
  ...['/', '/restaurants', '/restaurants/1', '/cuisines/pizza', '/popular', '/offers',
    '/payments/methods', '/drivers', '/support/faq', '/login']
    .map(page => [`frontend ${page}`, `${frontend}${page}`, 200]),
];

let failed = 0;
for (const [name, url, expected] of checks) {
  let status = 'no answer';
  try {
    status = (await fetch(url, { signal: AbortSignal.timeout(20000) })).status;
  } catch { /* keep 'no answer' */ }
  const ok = status === expected;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(34)} ${status} (expected ${expected})`);
}
console.log(failed ? `\n${failed} check(s) failed.` : `\nAll ${checks.length} checks passed.`);
process.exit(failed ? 1 : 0);
