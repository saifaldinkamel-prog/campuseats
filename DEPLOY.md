# Deployment (Vercel)

Every service and the frontend is its own Vercel project, built from its own folder of this repo.
The live URLs are in [URLS.md](URLS.md).

## Deploy one service

1. Push your folder to `main` on GitHub.
2. On Vercel: **Add New → Project** → import this repo.
3. **Root Directory**: your folder, for example `backend/delivery-service`. **Framework preset**: NestJS (Next.js for `frontend/`).
4. **Project name**: the service name, for example `cs425-delivery`.
5. **Environment Variables**: add the names from the table below (values are shared in the team's private group, never in Git).
6. Deploy. Wait for **Ready**, then open `<your-url>/health`. It must return `{ "service": "...", "status": "ok" }`.
7. Add the live URL to the gateway environment variables and to URLS.md.

After you change an environment variable, **Redeploy**: a new value is used only after the next deploy.

## Environment variables per project

| Project | Variables |
|---|---|
| every service | `MONGODB_URI`, `MONGODB_DB_NAME` (its own `<name>_db`), `INTERNAL_API_KEY` |
| auth-service | + `JWT_SECRET` |
| cart-service | + `MENU_SERVICE_URL`, `ORDERS_SERVICE_URL` |
| orders-service | + `FRONTEND_ORIGIN` (CORS for the live tracking page) |
| reviews-service | + `ORDERS_SERVICE_URL` |
| payments-service | + `ORDERS_SERVICE_URL`, `COUPONS_SERVICE_URL`, `WEBHOOK_SECRET` |
| delivery-service | + `ORDERS_SERVICE_URL` |
| api-gateway | `JWT_SECRET`, `INTERNAL_API_KEY`, `FRONTEND_ORIGIN`, and all 9 `*_SERVICE_URL` |
| frontend | `NEXT_PUBLIC_API_URL` (gateway URL), `NEXT_PUBLIC_ORDERS_STREAM_URL` (orders-service URL) |

`PORT` is set by Vercel online. `FRONTEND_ORIGIN` holds the allowed frontend URLs, comma separated (local + Vercel).

## Order of deployment

1. auth, menu, reviews, cart, orders, payments, coupons, delivery, support (any order).
2. api-gateway, after all the service URLs are known.
3. frontend, after the gateway URL is known.
4. Add the frontend URL to `FRONTEND_ORIGIN` in the gateway and orders-service, then redeploy both.

Pages built at build time (SSG, like the FAQ and payment methods) keep the data they had then:
redeploy the frontend after a backend change they depend on.

## Check everything

From the repo root:

```
node smoke-test.mjs
```

It calls `/health` on all 10 backend projects, the public gateway routes (and checks that "my ..." routes
answer 401 without a login), and the main frontend pages. It needs no secrets.

## Common problems

| Problem | Fix |
|---|---|
| Build crashes with `ERR_REQUIRE_ESM` | `"type": "module"` in package.json, `"module": "nodenext"` in tsconfig.json, `.js` at the end of local imports, Node 24 |
| 500 on every request | wrong `MONGODB_URI`, or the Mongo user has no rights on that database |
| 503 "service is unavailable" from the gateway | a `*_SERVICE_URL` is missing or wrong in the gateway, or the service is still waking up (try again) |
| CORS error in the browser | the frontend URL is missing from `FRONTEND_ORIGIN` (gateway, or orders-service for tracking) |
| Data disappears | do not keep data in memory: Vercel runs many instances. Always save in MongoDB |
