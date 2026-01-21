# Local Organic Vegetable Online Direct Sales Platform (SHAPE FYP)

A full-stack web application for connecting local farmers with customers interested in purchasing fresh, organic vegetables online with direct delivery.

## 📋 Table of Contents
- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Database](#database)

## 📝 Project Overview

This platform enables:
- **Farmers** to list and sell organic vegetables
- **Customers** to browse, order, and pay for fresh produce
- **Admins** to manage the platform
- **Order tracking** with delivery status updates
- **Product reviews** and ratings from customers

## 🛠️ Tech Stack

### Frontend
- **Framework**: Angular 20+ (latest)
- **Language**: TypeScript
- **Styling**: CSS
- **Architecture**: Server-side rendering (Angular SSR)

### Backend
- **Runtime**: Node.js (v25+)
- **Framework**: Express.js
- **Database Client**: PostgreSQL (pg)
- **Module Type**: ESM (ES Modules - .mjs files)

### Database
- **DBMS**: PostgreSQL
- **Admin Tool**: pgAdmin 4

### DevOps
- **Containerization**: Docker
- **Orchestration**: Docker Compose

## 📁 Project Structure

```
SHAPE-FYP-Project/
├── README.md
└── System/
    ├── docker-compose.yml
    ├── backend/
    │   ├── Dockerfile_brackend
    │   ├── package.json
    │   ├── server.mjs
    │   └── routes/
    │       ├── getRoutes.mjs
    │       ├── postRoutes.mjs
    │       ├── putRoutes.mjs
    │       └── deleteRoutes.mjs
    ├── database/
    │   ├── Dockerfile_database
    │   ├── package.json
    │   ├── init.sql
    │   └── pgdata/
    └── frontend/
        ├── Dockerfile_frontend
        ├── package.json
        ├── angular.json
        ├── src/
        │   ├── index.html
        │   ├── main.ts
        │   ├── server.ts
        │   ├── styles.css
        │   └── app/
        └── public/
```

## 🗄️ Database Schema

### Tables

| Table | Purpose |
|-------|---------|
| **users** | Stores user information (customers, farmers, admins) |
| **products** | Organic vegetables listed by farmers |
| **orders** | Customer orders |
| **order_items** | Individual items within an order |
| **payments** | Payment records and status |
| **delivery** | Delivery tracking information |
| **reviews** | Customer reviews and ratings for products |

### Key Relationships
- Users → Products (farmer creates products)
- Users → Orders (customer places orders)
- Orders → Order_Items → Products
- Orders → Payments
- Orders → Delivery
- Users → Reviews (customer reviews product)

## 🚀 Installation & Setup

### Prerequisites
- Docker & Docker Compose installed
- Node.js v20+ (optional, for local development)
- PostgreSQL client tools (optional)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/SHAPE-FYP-Project.git
cd SHAPE-FYP-Project/System
```

### 2. Environment Configuration
The docker-compose.yml is pre-configured with:
- **Database**: PostgreSQL on port 5432
- **Backend**: Express on port 8080
- **Frontend**: Angular on port 8686
- **pgAdmin**: Database UI on port 5050

### 3. Build and Run with Docker

**Start all services:**
```bash
docker-compose up --build
```

**Or run specific services:**
```bash
# Start PostgreSQL only
docker-compose up postgres pgadmin

# Start backend
docker-compose up node

# Start frontend
docker-compose up angular
```

**Stop services:**
```bash
docker-compose down
```

## 🎯 Running the Application

### With Docker (Recommended)
```bash
cd System
docker-compose up --build
```

Access the application:
- **Frontend**: http://localhost:8686
- **Backend API**: http://localhost:8080
- **pgAdmin**: http://localhost:5050 (admin@admin.com / admin123)

### Local Development

**Backend:**
```bash
cd System/backend
npm install
node server.mjs
```

**Frontend:**
```bash
cd System/frontend
npm install
npm start
```

## 📡 API Endpoints

### GET Endpoints (Read Data)
- `GET /user` - Get all users
- `GET /products` - Get all products
- `GET /orders` - Get all orders
- `GET /order_items` - Get all order items
- `GET /payments` - Get all payments
- `GET /delivery` - Get all delivery records
- `GET /reviews` - Get all reviews

### POST Endpoints (Create Data)
- `POST /user` - Create new user
- `POST /products` - Create new product
- `POST /orders` - Create new order
- `POST /order_items` - Add item to order
- `POST /payments` - Record payment
- `POST /delivery` - Create delivery record
- `POST /reviews` - Add review

### PUT Endpoints (Update Data)
- `PUT /user/:id` - Update user
- `PUT /products/:id` - Update product
- `PUT /orders/:id` - Update order status
- `PUT /payments/:id` - Update payment status
- `PUT /delivery/:id` - Update delivery status

### DELETE Endpoints (Remove Data)
- `DELETE /user/:id` - Delete user
- `DELETE /products/:id` - Delete product
- `DELETE /orders/:id` - Delete order
- `DELETE /order_items/:id` - Delete order item
- `DELETE /payments/:id` - Delete payment
- `DELETE /delivery/:id` - Delete delivery record
- `DELETE /reviews/:id` - Delete review

## 💾 Database

### Connect to PostgreSQL via Docker

**Using psql:**
```bash
docker exec -it shape-fyp-project-postgres-1 psql -U admin -d mydb
```

**Using pgAdmin:**
1. Navigate to http://localhost:5050
2. Login: admin@admin.com / admin123
3. Add server:
   - Hostname: `postgres`
   - Port: `5432`
   - Username: `admin`
   - Password: `pass123`
   - Database: `mydb`

### Database Initialization

The `database/init.sql` file automatically:
- Creates all 7 tables with proper relationships
- Sets up indexes for performance
- Inserts 35+ test records for development

## 🔑 Test Data

Sample users included:
- **Customers**: John Smith, Mary Johnson, David Lee
- **Farmers**: Tom Chen, Sarah Wong, Michael Tan
- **Admin**: Admin User

Sample products: 10 organic vegetables (spinach, lettuce, carrots, tomatoes, etc.)

Sample orders: 5 orders with different statuses and payment records

## 📦 Dependencies

### Backend (package.json)
```json
{
  "express": "^5.2.1",
  "pg": "^8.11.3",
  "cors": "^2.8.5"
}
```

### Frontend (package.json)
Angular 20+ with TypeScript and build tools

## 🐛 Troubleshooting

### Container won't start
```bash
# Check container logs
docker-compose logs node
docker-compose logs postgres

# Rebuild containers
docker-compose down
docker-compose build --no-cache
docker-compose up

# Connect to PostgreSQL manually
docker exec -it postgres_db psql -U postgres -d mydatabase
```

### Database connection errors
- Ensure PostgreSQL container is healthy: `docker-compose ps`
- Verify credentials in docker-compose.yml match init.sql
- Check backend logs: `docker-compose logs node`

### Port conflicts
- Update ports in docker-compose.yml if 8080, 5432, 8686, or 5050 are in use

## 📄 License

ISC

## 👥 Contributors

FYP Team - SHAPE Project

---

**Last Updated**: January 9, 2026
