# CampusEats

A campus food ordering and delivery system built with microservices.
Students browse restaurants, order, pay, follow the delivery live and chat with support.

**Live website:** https://cs425-frontend-murex.vercel.app

![CampusEats home page](docs/screenshots/home.png)

## Features

- Restaurants, menus, reviews and popular items
- Cart, checkout and discount coupons
- Payments confirmed by a signed webhook from a simulated payment provider
- Live order tracking with Server-Sent Events
- Support chat with long polling, and a live menu with short polling
- Accounts with JWT login

| Menu | Live order tracking | Support chat |
|---|---|---|
| ![Restaurant menu](docs/screenshots/menu.png) | ![Order tracking](docs/screenshots/tracking.png) | ![Support chat](docs/screenshots/support.png) |

## Architecture

```text
Next.js frontend  ->  API Gateway  ->  Auth Service + 8 NestJS microservices
                                       each one has its own MongoDB database
```

The frontend and every service are deployed separately on Vercel.
The frontend uses static, incremental, server and client rendering, depending on the page.

**Built with:** TypeScript, Next.js, React, NestJS, MongoDB, Vercel

## Folders and owners

| Folder | Port | Database | Owner |
|---|---|---|---|
| `frontend/` | 3000 | - | Role 3 (shell), every role adds its own pages |
| `backend/api-gateway/` | 4000 | - | Role 1 |
| `backend/auth-service/` | 4001 | `auth_db` | Role 2 |
| `backend/menu-service/` | 4010 | `menu_db` | Role 1 |
| `backend/reviews-service/` | 4011 | `reviews_db` | Role 1 |
| `backend/cart-service/` | 4020 | `cart_db` | Role 2 |
| `backend/orders-service/` | 4021 | `orders_db` | Role 2 |
| `backend/payments-service/` | 4030 | `payments_db` | Role 3 |
| `backend/coupons-service/` | 4031 | `coupons_db` | Role 3 |
| `backend/delivery-service/` | 4040 | `delivery_db` | Role 4 |
| `backend/support-service/` | 4041 | `support_db` | Role 4 |

## Team

| Role | Member | Work |
|---|---|---|
| 1 | Ahmed Bahig | Menu, reviews and API gateway |
| 2 | Shahd Mahmoud | Cart, orders and authentication |
| 3 | Abdelrahman Osama | Payments, coupons and frontend shell |
| 4 | Saifaldin Kamel | Delivery and support services, repository and deployment lead |

Team project for the Service-Oriented Computing course (CS425) at MSA University.

## How we work (GitHub Desktop)

1. Before you start: **Fetch origin**, then **Pull**.
2. Work only inside your own folders.
3. When you finish something: write a short message, **Commit to main**, then **Push origin**.
4. Never upload `.env` (passwords). If GitHub Desktop lists a `.env` file, untick it.
5. Before you change a shared file (the gateway `app.module.ts` or the navbar): Pull first, make the small change, push right away, and tell the group.

## Live URLs

See [URLS.md](URLS.md).

## Deployment and smoke test

See [DEPLOY.md](DEPLOY.md). To check every live service and page: `node smoke-test.mjs`
