# SHAPE — Smart Harvest & Agricultural Produce E-commerce

## About the Project

SHAPE is a full-stack e-commerce web application for buying and selling agricultural produce (vegetables and farm products). It is built as a Final Year Project and includes the following features:

- **Product browsing** — browse products by category (leafy, root, fruit, etc.) with multilingual support (English / Thai)
- **User accounts** — customer, farmer, and admin roles with login, profile management, and address handling
- **Shopping cart & checkout** — add items to cart, place orders, and track order status
- **Order management** — customers can view their order history; admins can manage all orders and products
- **Reviews** — customers can leave product reviews
- **AI recipe suggestions** — an on-device LLM (via Ollama) generates recipe ideas based on selected products
- **Admin dashboard** — manage products, users, and view store statistics
- **pgAdmin** — a web UI for inspecting the PostgreSQL database directly

### Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite) |
| Backend | Node.js (Express, ESM) |
| Database | PostgreSQL |
| AI / LLM | Ollama (default model: `qwen2.5:7b`) |
| DB Admin | pgAdmin 4 |
| Containerisation | Docker + Docker Compose |

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- An **NVIDIA GPU** with the NVIDIA Container Toolkit installed (required for Ollama GPU acceleration). CPU-only mode is possible by removing the `deploy.resources` block from `docker-compose.yml`.
- A `.env` file in this directory (see below)

---

## Environment Variables

Create a `.env` file next to `docker-compose.yml` with the following values:

```env
POSTGRES_DB={your_database_name}
POSTGRES_USER={your_database_user}
POSTGRES_PASSWORD={your_database_password}
MODEL_NAME=qwen2.5:7b {model you want to use from Ollama's library}
```

> You can change `MODEL_NAME` to any model available on [Ollama's model library](https://ollama.com/library). The container will pull the model automatically on first start.

---

## Running with Docker

### 1. Build and start all services

```bash
docker compose up --build
```

On the first run Docker will:
1. Build the PostgreSQL image and run `init.sql` + all seed files in `database/test_data/`
2. Build the Node.js backend image and install dependencies
3. Build the React frontend image (served by Vite dev server)
4. Pull the Ollama model specified in `MODEL_NAME`

### 2. Access the application

| Service | URL |
|---|---|
| Frontend (React) | http://localhost:9523 |
| Backend API | http://localhost:8080 |
| Ollama API | http://localhost:11434 |
| pgAdmin | http://localhost:5050 |

**pgAdmin login:** `admin@admin.com` / `admin123`  
To connect pgAdmin to the database use hostname `postgres_db`, port `5432`, and the credentials from your `.env` file.

### 3. Stop all services

```bash
docker compose down
```

To also delete all stored data (volumes):

```bash
docker compose down -v
```

---

## Project Structure

```
System/
├── docker-compose.yml
├── .env                   # (create this — not committed)
├── backend/               # Express REST API (Node.js ESM)
│   ├── server.mjs
│   └── routes/            # GET / POST / PUT / DELETE handlers
├── database/              # PostgreSQL init SQL + seed data
│   ├── init.sql
│   └── test_data/
└── frontend/              # React + Vite application
    └── src/
        ├── layout/        # Page components (HomePage, Cart, Checkout …)
        └── component/     # Shared UI components (Header, Footer …)
```
