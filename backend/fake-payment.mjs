// Real-time feature (webhook): a fake payment provider. It plays the role of THEIR server.
// Usage (from backend/):  node fake-payment.mjs <paymentId> [--fail] [--wrong-secret]
// It signs the JSON body with the shared secret and POSTs it DIRECTLY to payments-service
// (not through the gateway: the gateway re-builds the JSON and the signature would not match).
import { createHmac } from 'node:crypto';

// Local runs: read WEBHOOK_SECRET from payments-service/.env if it is not set already.
if (!process.env.WEBHOOK_SECRET) {
  try { process.loadEnvFile(new URL('./payments-service/.env', import.meta.url)); } catch { /* no .env */ }
}

const paymentsUrl = process.env.PAYMENTS_URL || 'http://localhost:4030';
const secret = process.argv.includes('--wrong-secret') ? 'not-the-real-secret' : process.env.WEBHOOK_SECRET;
if (!secret) throw new Error('Set WEBHOOK_SECRET (the same value as payments-service/.env)');
const [paymentId = '1'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const event = process.argv.includes('--fail') ? 'payment.failed' : 'payment.succeeded';

const body = JSON.stringify({ event, paymentId: Number(paymentId) });
const signature = createHmac('sha256', secret).update(body).digest('hex');

const response = await fetch(`${paymentsUrl}/payments/webhook`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'x-signature': signature },
  body,
});
console.log(`Webhook ${event} for payment #${paymentId}: HTTP ${response.status}`, await response.text());
