# E-commerce API (Backend)

Node.js + Express + Prisma + PostgreSQL + Redis + Stripe (test mode).

## 1. Start database + redis (Docker)

From the **project root** (one level up, where `docker-compose.yml` is):

```bash
docker compose up -d
```

This starts Postgres (port 5432) and Redis (port 6379) only. The app itself runs via pnpm, not Docker.

## 2. Install dependencies

Run this from the **project root** (not inside apps/api) so the workspace is set up correctly:

```bash
pnpm install
```

pnpm will block native build scripts (prisma, sharp) the first time for security. This is expected — approve them once with:

```bash
pnpm approve-builds --all
```

Then re-run `pnpm install` (should say "Already up to date"). This is a one-time step per machine; the approval is saved in `pnpm-workspace.yaml`.

## 3. Environment variables

`.env` is already created from `.env.example` with values that match `docker-compose.yml`. Update `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` with your own Stripe **test mode** keys when ready (https://dashboard.stripe.com/test/apikeys). Until then, checkout with `paymentMethod: "COD"` works with placeholder keys; Stripe checkout will fail without real test keys.

## 4. Generate Prisma client & run migrations

From `apps/api`:

```bash
cd apps/api
pnpm exec prisma generate
pnpm exec prisma migrate dev --name init
```

## 5. Seed the database (creates admin user + sample data)

```bash
pnpm exec prisma db seed
```

Admin login after seeding:
- Email: `admin@store.com`
- Password: `Admin@123`

## 6. Run the API

```bash
pnpm dev
```

API runs at `http://localhost:5000`. Health check: `GET http://localhost:5000/health`

## Image upload sizes (enforced automatically, server resizes on upload)

| Type      | Size (px)   |
|-----------|-------------|
| Banner    | 1920 x 800  |
| Category  | 400 x 400   |
| Product   | 800 x 800   |
| Blog cover| 1200 x 630  |
| Brand logo| 300 x 150   |
| Avatar    | 200 x 200   |

## Key routes overview

- `POST /api/auth/register` / `login` / `refresh` / `logout` / `GET /api/auth/me`
- `GET/POST/PATCH/DELETE /api/cart/*` — works for guest (cookie+Redis) and logged-in users (DB); guest cart auto-merges into user cart on login/register
- `GET /api/products`, `GET /api/products/:slug`, admin CRUD under same router
- `GET /api/categories`, `GET /api/brands`
- `POST /api/orders/checkout` (COD or STRIPE), `GET /api/orders`, `GET /api/orders/:orderNumber`
- `POST /api/orders/webhook/stripe` — Stripe webhook (raw body)
- `POST /api/reviews` (only after a DELIVERED order), `GET /api/reviews/product/:productId`
- `GET/POST/DELETE /api/wishlist`
- `GET /api/coupons/validate/:code`, admin coupon CRUD
- CMS: `/api/pages/:slug`, `/api/blogs`, `/api/banners`, `/api/home-sections`, `/api/settings`, `/api/contact` (+ `/api/admin/*` variants for managing them)
- `/api/users/*` — profile, addresses, change-password, avatar
- `GET /api/admin/dashboard` — stats for admin panel
- `GET /sitemap.xml`, `GET /robots.txt` — auto-generated SEO files

All list endpoints are paginated (`?page=&limit=`). All admin routes require `Authorization: Bearer <accessToken>` from a user with `role: ADMIN`.

## Testing the API

Import the routes into Postman/Insomnia, or use curl, e.g.:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"test123"}'
```

Next step once this is verified: scaffold the Next.js frontend (`apps/web`) that consumes this API.
