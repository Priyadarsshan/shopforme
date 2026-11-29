# MyStore — Full-Stack E-Commerce Platform (Next.js 15 + Express + PostgreSQL + Prisma)

A production-ready, open-source **full-stack e-commerce web application** built with **Next.js 15 (App Router)**, **Express.js**, **PostgreSQL**, **Prisma ORM**, **Redis**, and **Stripe**. Includes a complete customer storefront, guest & user cart persistence, order tracking, product reviews, and a full-featured admin panel for managing products, categories, orders, coupons, blogs, pages, and SEO — all built with modern, popular, and actively maintained packages.

Whether you're learning full-stack development, building a freelance client project, or launching your own online store, this repo gives you a real, working e-commerce foundation instead of a toy demo.

![Node](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-Cache-DC382D?logo=redis&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?logo=stripe&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the App](#running-the-app)
- [Admin Panel](#admin-panel)
- [API Overview](#api-overview)
- [SEO Features](#seo-features)
- [Security](#security)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Features

### 🛍️ Customer Storefront
- Home, Shop, Product Detail, About, Contact, and Blog pages — all server-rendered for fast loads and SEO
- Guest shopping cart (persisted via Redis + cookies) that **automatically merges into the user's account cart on login/register**
- Product search, category & brand filters, price range, and sorting
- Product variants (size, color, etc.), stock tracking, and low-stock awareness
- Wishlist, product reviews (verified-purchase only), and star ratings
- Coupon codes, order tracking with a visual status timeline
- Checkout with Cash on Delivery or Stripe (test mode)
- Password reset flow with optional SMTP email delivery

### 🛠️ Admin Panel
- Dashboard with revenue, orders, low-stock, and pending-review stats
- Full CRUD for Products (with variants & image upload), Categories, Brands, Banners, Blog Posts, Pages, Coupons, and Users
- **Rich text editor** (TipTap) for product descriptions, blog posts, and custom pages — H1/H2/H3, bold, links, images
- **Home page builder** — reorder sections, edit titles/subtitles, hand-pick exactly which products/categories/blogs appear in each section, and show/hide sections
- Order management with status updates and tracking history
- Review moderation (approve/reject)
- Sitemap control: automatic generation, per-item exclusion, custom sitemap upload, or fully disabled
- Site-wide SEO defaults and social links

### 🔍 SEO Built-In
- Per-page meta titles, meta descriptions, and focus keywords (products, categories, blogs, and custom pages)
- Auto-generated `sitemap.xml` and `robots.txt`
- JSON-LD structured data (Product, Article, BreadcrumbList schemas)
- Semantic heading structure, descriptive alt text on all images, and clean canonical URLs

### 🔒 Security & Reliability
- JWT access + refresh token authentication with rotation
- bcrypt password hashing, rate limiting, Helmet security headers, CORS
- Server-side input validation (Zod) and HTML sanitization (XSS protection) on all rich-text content
- Centralized error handling and Winston logging (`error.log` / `combined.log`)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, Tailwind CSS, Zustand, TanStack Query |
| Backend | Node.js, Express.js |
| Database | PostgreSQL + Prisma ORM |
| Caching / Sessions | Redis (guest cart storage) |
| Payments | Stripe (test mode) |
| File Storage | Local disk (Multer + Sharp for image resizing) |
| Email | Nodemailer (optional SMTP) |
| Rich Text | TipTap editor |
| Package Manager | pnpm (monorepo workspaces) |
| Containers | Docker Compose (PostgreSQL + Redis only — app runs natively) |

---

## Architecture

Full system architecture and database ER diagrams (rendered with Mermaid, viewable directly on GitHub):

- 📐 [Architecture Diagram](./architecture/architecture-diagram.md) — how the frontend, API, database, cache, and Stripe fit together, plus key request flows (guest→user cart merge, checkout, admin SEO edits)
- 🗂️ [Entity-Relationship Diagram](./architecture/erd.md) — full database schema and relationships (users, catalog, cart, orders, reviews, CMS)

---

## Project Structure

```
ecommerce/
├── architecture/              # Architecture & ER diagrams (Mermaid)
├── docker-compose.yml         # PostgreSQL + Redis only
├── pnpm-workspace.yaml
├── apps/
│   ├── api/                   # Express REST API
│   │   ├── prisma/            # Schema, migrations, seed script
│   │   └── src/
│   │       ├── controllers/
│   │       ├── routes/
│   │       ├── middlewares/
│   │       ├── services/
│   │       └── utils/
│   └── web/                   # Next.js 15 frontend
│       └── src/
│           ├── app/           # App Router pages (storefront + /admin)
│           ├── components/
│           ├── store/         # Zustand stores
│           └── lib/
└── packages/
    └── shared/                 # Shared types/validators (future use)
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- pnpm (`corepack enable` or `npm i -g pnpm`)
- Docker (for PostgreSQL + Redis)

### Clone & Install

```bash
git clone https://github.com/farrukh-ali-khan/<repo-name>.git
cd <repo-name>

# start the database and cache (app itself runs natively via pnpm)
docker compose up -d

# install dependencies
pnpm install
pnpm approve-builds --all   # one-time: approves native build scripts (prisma, sharp)
pnpm install
```

## Environment Variables

Copy the example env files and fill in your own values:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Key variables (see `.env.example` for the full list):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Auth token signing secrets |
| `STRIPE_SECRET_KEY` | Stripe test-mode secret key |
| `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` | Optional — email delivery for password resets |
| `NEXT_PUBLIC_API_URL` | Backend URL used by the frontend |

## Database Setup

```bash
cd apps/api
pnpm exec prisma generate
pnpm exec prisma migrate dev --name init
pnpm exec prisma db seed
```

Seeding creates an admin account, a demo customer account, sample categories/brands/products, banners, blog posts, and reviews so the storefront looks populated immediately.

| Role | Email | Password |
|---|---|---|
| Admin | admin@store.com | Admin@123 |
| Demo customer | demo@store.com | Demo@123 |

## Running the App

```bash
# terminal 1 — API (http://localhost:5000)
cd apps/api && pnpm dev

# terminal 2 — Frontend (http://localhost:3000)
cd apps/web && pnpm dev
```

## Admin Panel

Visit **`/admin`** — it has its own dedicated login, separate from the customer login at `/login`.

## API Overview

All endpoints are prefixed with `/api`. Highlights:

- `POST /api/auth/register`, `/login`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password`
- `GET/POST/PATCH/DELETE /api/cart/*` — works for both guest and authenticated users
- `GET /api/products`, `/api/products/:slug` — filtering, sorting, pagination
- `POST /api/orders/checkout` — Cash on Delivery or Stripe
- `POST /api/orders/webhook/stripe` — Stripe payment confirmation webhook
- `GET /sitemap.xml`, `GET /robots.txt` — auto-generated SEO files

Admin-only routes live under `/api/*/admin/*` and require a `Bearer` token from an `ADMIN` role account.

See the [ER Diagram](./architecture/erd.md) for the full data model behind these endpoints.

## SEO Features

This project was built with search engine visibility as a first-class concern, not an afterthought:

- Server-side rendering for all customer-facing pages (Next.js App Router)
- Editable meta title, meta description, and focus keyword for every product, category, blog post, and page
- Dynamic `sitemap.xml` with admin controls to exclude specific items, add custom URLs, upload a fully custom sitemap, or disable it entirely
- JSON-LD structured data for products, articles, and breadcrumbs
- Descriptive, admin-editable `alt` text on every image
- Clean, semantic URLs and canonical tags throughout

## Security

- Passwords hashed with bcrypt (12 rounds)
- JWT access tokens (short-lived) + refresh tokens (rotated on use, stored server-side)
- Rate limiting on authentication endpoints
- Helmet HTTP security headers, CORS restricted to the configured client origin
- All rich-text/HTML input sanitized server-side before storage (XSS protection)
- Request validation with Zod on all write endpoints

## Roadmap

- [ ] Product variant management UI in the admin panel
- [ ] Product image gallery reordering/deletion
- [ ] Automatic stock restoration on order cancellation/refund
- [ ] Cloudinary / S3 image storage option for production deployments
- [ ] Multi-language (i18n) support

## Contributing

Contributions, issues, and feature requests are welcome. Feel free to open an issue or submit a pull request.

## License

This project is licensed under the LICENSE.

---

**Keywords:** full stack ecommerce, nextjs ecommerce template, express prisma postgresql ecommerce, open source online store, nextjs 15 app router ecommerce, react ecommerce admin panel, stripe checkout nextjs, nodejs ecommerce api, self-hosted online store, ecommerce boilerplate
