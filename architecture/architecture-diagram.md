# System Architecture

High-level architecture of the MyStore full-stack e-commerce platform: a Next.js 15 frontend, an Express.js REST API, PostgreSQL for persistent data, Redis for guest-cart sessions, and Stripe for payments.

```mermaid
flowchart TB
    subgraph Client["Client"]
        Browser["Browser / Mobile Web<br/>(Guest or Logged-in User)"]
    end

    subgraph Frontend["Frontend — apps/web"]
        NextJS["Next.js 15 (App Router)<br/>SSR storefront + CSR admin panel<br/>Zustand · TanStack Query · Tailwind"]
    end

    subgraph Backend["Backend — apps/api"]
        Express["Express.js REST API<br/>JWT auth · Zod validation · Winston logging"]
        Auth["Auth Controller<br/>Access + Refresh JWT"]
        Cart["Cart Service<br/>Guest ↔ User cart merge"]
        Orders["Order Controller<br/>Checkout · Stripe webhook"]
        SEO["SEO Controller<br/>sitemap.xml · robots.txt"]
        Upload["Upload Middleware<br/>Multer + Sharp (image resize)"]
    end

    subgraph Data["Data Layer"]
        Postgres[("PostgreSQL<br/>via Prisma ORM")]
        Redis[("Redis<br/>Guest cart cache")]
        Disk[("Local Disk<br/>apps/api/uploads")]
    end

    subgraph External["External Services"]
        Stripe["Stripe<br/>(test mode payments)"]
        SMTP["SMTP Provider<br/>(optional — password reset emails)"]
    end

    Browser -->|HTTPS| NextJS
    NextJS -->|"REST calls (/api/*)<br/>+ cookies (guest_cart_id, refresh_token)"| Express

    Express --> Auth
    Express --> Cart
    Express --> Orders
    Express --> SEO
    Express --> Upload

    Auth -->|Prisma Client| Postgres
    Cart -->|ioredis| Redis
    Cart -->|Prisma Client| Postgres
    Orders -->|Prisma Client| Postgres
    Orders -->|Create PaymentIntent<br/>+ webhook confirmation| Stripe
    Upload -->|Resized WebP images| Disk
    Auth -.->|Password reset link| SMTP

    NextJS -.->|"Static file serving<br/>/uploads/*"| Disk

    subgraph Docker["Docker Compose (infra only)"]
        Postgres
        Redis
    end
```

## Request Flow Examples

### Guest adds to cart → logs in
```
Guest → Next.js → POST /api/cart/items (no auth) → Redis (guest_cart_id cookie)
Guest → Next.js → POST /api/auth/login → Express merges Redis cart into Postgres Cart → JWT issued
```

### Checkout with Stripe
```
User → Next.js → POST /api/orders/checkout → Express creates Order (PENDING) + Stripe PaymentIntent
Stripe → Express (webhook) POST /api/orders/webhook/stripe → Order marked CONFIRMED/PAID
```

### Admin edits SEO content
```
Admin → Next.js (/admin/pages) → PATCH /api/admin/pages → sanitizeHtml() → Postgres
Public visitor → Next.js Server Component → GET /api/pages/:slug → generateMetadata() → rendered <head>
```

## Why this structure

- **Decoupled API-first design** — the Express API has no knowledge of Next.js; any frontend (mobile app, another web client) could consume the same REST API.
- **Guest cart in Redis, not Postgres** — avoids creating throwaway database rows for visitors who never convert, while still surviving page reloads via a cookie-scoped key.
- **Docker only wraps infrastructure** (Postgres + Redis) — the application layer runs natively via pnpm, keeping local development fast and debuggable.
