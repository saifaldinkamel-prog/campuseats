# Next.js frontend (port 3000)

The shell (layout, navbar, home, login, register, `lib/`, `components/`) belongs to **Role 3**.
Every role adds **only its own folders** under `app/` and one link in the navbar (`app/layout.tsx`).

## Which folder belongs to which role

| Role | Folders under `app/` |
|---|---|
| Role 1 | `app/restaurants`, `app/cuisines` |
| Role 2 | `app/cart`, `app/orders`, `app/popular` |
| Role 3 | `app/checkout`, `app/payments`, `app/offers` (+ the shell) |
| Role 4 | `app/support`, `app/delivery`, `app/drivers` |

## Run it

```
cd frontend
copy .env.local.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. `NEXT_PUBLIC_API_URL` is the gateway, `NEXT_PUBLIC_ORDERS_STREAM_URL` is orders-service (live SSE tracking page only).

## Login

The login and register pages save the token in a cookie: `token=<jwt>; path=/; max-age=86400`.
`components/NavAuth.tsx` shows the user name (from the token) and a Logout button that clears the cookie.

## Calling the gateway with `api()` (`lib/api.ts`)

```ts
import { api } from '../../lib/api';
import type { Coupon, Payment } from '../../lib/types';

// Public data, no login (CSR page, inside useEffect):
const offers = await api<Coupon[]>('/coupons/active');

// With login, in the BROWSER ('use client'): the token is read from the cookie by itself.
const payment = await api<Payment>('/payments', { method: 'POST', body: JSON.stringify({ orderId: 7 }) });

// With login, on the SERVER (SSR page): read the cookie and pass the token as the 3rd argument.
import { cookies } from 'next/headers';
const token = (await cookies()).get('token')?.value;
const mine = await api<Payment[]>('/payments/mine', undefined, token);
```

`api()` always uses `cache: 'no-store'`. For **SSG** and **ISR** pages call `fetch` directly instead, otherwise the page becomes SSR.

Shared CSS classes in `app/globals.css`: `.card`, `.btn`, `.badge`, `.grid` (plus the lab classes `.panel`, `.items`, `.tiles`...).
Shared types in `lib/types.ts`: update your own types there if your JSON fields change.
