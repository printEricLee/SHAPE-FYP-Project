# SHAPE — Local Organic Vegetable Direct Sales Platform

A full-stack Final Year Project that connects local farmers with customers buying fresh, organic vegetables online.

## Features

- Browse products by category (leafy / root / fruit) with English, Traditional Chinese and Simplified Chinese support
- Customer, farmer and admin accounts with profile management
- Shopping cart, checkout and order tracking
- Product reviews and ratings
- Admin dashboard with sales, payment, product and review statistics
- AI recipe suggestions generated on-device through Ollama
- pgAdmin for inspecting the PostgreSQL database

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS v4 |
| Backend | Node.js + Express 5 (ES modules) |
| Database | PostgreSQL 16 |
| AI / LLM | Ollama |
| DB Admin | pgAdmin 4 |
| Containerisation | Docker + Docker Compose |

## Project Structure

```
SHAPE-FYP-Project/
├── README.md
├── manual/                     # API documentation (GET / POST / PUT / DELETE)
└── System/
    ├── docker-compose.yml
    ├── .env.example            # copy to .env and edit
    ├── backend/
    │   ├── Dockerfile.backend
    │   ├── server.mjs
    │   └── routes/             # Get / Post / Put / Delete handlers
    ├── database/
    │   ├── Dockerfile_db
    │   ├── init.sql            # schema + seed loader
    │   └── test_data/          # seed SQL files
    └── frontend/
        ├── Dockerfile.frontend
        └── src/
            ├── component/      # Header, Footer, Banner
            └── layout/         # Pages (HomePage, Product, Cart, Checkout …)
```

## Getting Started

### Prerequisites

- Docker Desktop (with the NVIDIA Container Toolkit if you want GPU-accelerated Ollama)
- Node.js 20+ (optional, for local development without Docker)

### 1. Configure environment

```bash
cd System
cp .env.example .env
```

Edit `.env`:

```env
POSTGRES_DB=postgres_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
MODEL_NAME=qwen2.5:7b
```

> `MODEL_NAME` can be any model from https://ollama.com/library. The container pulls it on first start.

### 2. Run with Docker

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:9523 |
| Backend API | http://localhost:8080 |
| Ollama API | http://localhost:11434 |
| pgAdmin | http://localhost:5050 |
| PostgreSQL | localhost:55432 |

pgAdmin login: `admin@admin.com` / `admin123`.  
Connect to the database with host `postgres_db`, port `5432`, and the credentials from `.env`.

### Demo accounts (seed data)

| Role | Email | Password |
|---|---|---|
| Admin | `taiman.chan@gmail.com` | `admin123` |
| Farmer | `siuming.wong@yahoo.com.hk` | `farmer123` |
| Customer | `kayan.lee@outlook.com` | `customer123` |

> Seed data is only loaded when the database volume is empty. Run `docker compose down -v`
> before `docker compose up --build` to re-seed an existing installation.


Stop the stack:

```bash
docker compose down        # keep data
docker compose down -v     # also delete volumes
```

### Local development (without Docker)

```bash
# Backend
cd System/backend
npm install
npm start

# Frontend (in another terminal)
cd System/frontend
npm install
npm run dev
```

When running the backend outside Docker, point `POSTGRES_HOST` at your local database
(for example `POSTGRES_HOST=localhost POSTGRES_PORT=55432`) and make sure the
PostgreSQL container is running.

## API Overview

All API routes are prefixed with `/api`.

| Method | Example routes |
|---|---|
| GET | `/api/products`, `/api/products/details`, `/api/orders`, `/api/reviews/details`, `/api/stats/dashboard` |
| POST | `/api/users`, `/api/products`, `/api/orders`, `/api/orders/checkout`, `/api/reviews`, `/api/ask` |
| PUT | `/api/products/:id` |
| DELETE | `/api/products/:id` |

`POST /api/orders/checkout` creates an order and its items, and decrements stock,
inside a single database transaction. See the `manual/` folder for full request/response details.

## Database

- Schema is created by `System/database/init.sql`.
- Seed data lives in `System/database/test_data/`.
- Tables: `users`, `addresses`, `categories`, `products`, `orders`, `order_items`,
  `payments`, `deliveries`, `reviews`.

## Notes & Known Limitations

- Passwords are currently compared as plain text for demonstration purposes. Before any
  real deployment, hash passwords (e.g. with `bcrypt`/`argon2`) and issue sessions or JWTs.
- `.env` is ignored by git. Keep real credentials out of the repository.
- The Ollama GPU reservation requires an NVIDIA GPU. Remove the `deploy.resources` block
  from `docker-compose.yml` for CPU-only use.
