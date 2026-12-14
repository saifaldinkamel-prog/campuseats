# Live URLs

Every service has a `GET /health` route. All other routes need the header `x-api-key` (the team key from the private group), except through the gateway.

| Service | Owner | URL |
|---|---|---|
| Frontend | Role 3 | https://cs425-frontend-murex.vercel.app |
| API Gateway | Role 1 | https://cs425-gateway-ten.vercel.app |
| auth-service | Role 2 | https://cs425-auth.vercel.app |
| menu-service | Role 1 | https://cs425-menu-gamma.vercel.app |
| reviews-service | Role 1 | https://cs425-reviews-kappa.vercel.app |
| cart-service | Role 2 | https://cs425-cart.vercel.app |
| orders-service | Role 2 | https://cs425-orders.vercel.app |
| payments-service | Role 3 | https://cs425-payments.vercel.app |
| coupons-service | Role 3 | https://cs425-coupons.vercel.app |
| delivery-service | Role 4 | https://cs425-delivery.vercel.app |
| support-service | Role 4 | https://cs425-support.vercel.app |

When you deploy your service, replace `waiting` with your URL.
