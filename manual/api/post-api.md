# POST API Documentation

Base URL: `http://localhost:8080`

**Content-Type:** `application/json`

---

## Response Format

### Success Response
```json
{
  "status": "success",
  "code": 201,
  "data": { ... }
}
```

### Error Response
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Error description"
}
```

---

## Endpoints

### 1. Create User

**POST** `/api/users`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | ✅ Yes | User's full name |
| email | string | ✅ Yes | User's email (unique) |
| role | string | ✅ Yes | User role: `customer`, `farmer`, `admin` |
| phone | string | No | Phone number |
| password | string | No | Password (default: 'password123') |
| address | string | No | User's address |

**Example Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "12345678",
  "role": "customer",
  "password": "mypassword",
  "address": "123 Main Street"
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "code": 201,
  "data": {
    "user_id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "12345678",
    "address": "123 Main Street",
    "avatar_url": null,
    "role": "customer",
    "is_active": true,
    "created_at": "2026-01-21T10:00:00.000Z",
    "updated_at": "2026-01-21T10:00:00.000Z"
  }
}
```

**Error Response - Missing Fields (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Missing required fields: name, email, role"
}
```

**Error Response - Duplicate Email (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Database insert error: duplicate key value violates unique constraint \"users_email_key\""
}
```

---

### 2. Create Product

**POST** `/api/products`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | ✅ Yes | Product name |
| price | number | ✅ Yes | Product price |
| unit | string | ✅ Yes | Unit: `kg` or `bunch` |
| farmer_id | number | No | Farmer's user ID |
| description | string | No | Product description |
| category | string | No | Category: `leafy`, `root`, `fruit` |
| stock_quantity | number | No | Stock quantity (default: 0) |
| image_url | string | No | Product image URL |
| organic_certified | boolean | No | Organic certified (default: false) |

**Example Request:**
```json
{
  "farmer_id": 2,
  "name": "Organic Tomatoes",
  "description": "Fresh organic tomatoes from local farm",
  "category": "fruit",
  "price": 25.00,
  "stock_quantity": 100,
  "unit": "kg",
  "image_url": "https://example.com/tomato.jpg",
  "organic_certified": true
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "code": 201,
  "data": {
    "product_id": 1,
    "name": "Organic Tomatoes",
    "description": "Fresh organic tomatoes from local farm",
    "category": "fruit",
    "price": "25.00",
    "stock_quantity": "100.00",
    "unit": "kg",
    "image_url": "https://example.com/tomato.jpg",
    "organic_certified": true,
    "is_available": true,
    "farmer_id": 2,
    "created_at": "2026-01-21T10:00:00.000Z",
    "updated_at": "2026-01-21T10:00:00.000Z"
  }
}
```

**Error Response - Missing Fields (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Missing required fields: name, price, unit"
}
```

---

### 3. Create Order

**POST** `/api/orders`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| customer_id | number | ✅ Yes | Customer's user ID |
| total_amount | number | ✅ Yes | Order total amount |
| status | string | No | Status: `pending`, `confirmed`, `delivered` (default: pending) |
| shipping_address | string | No | Shipping address |
| shipping_phone | string | No | Shipping contact phone |
| notes | string | No | Order notes |

**Example Request:**
```json
{
  "customer_id": 1,
  "total_amount": 150.00,
  "status": "pending",
  "shipping_address": "456 Oak Street",
  "shipping_phone": "98765432",
  "notes": "Please deliver before 5pm"
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "code": 201,
  "data": {
    "order_id": 1,
    "customer_id": 1,
    "order_date": "2026-01-21T10:00:00.000Z",
    "status": "pending",
    "total_amount": "150.00",
    "shipping_address": "456 Oak Street",
    "shipping_phone": "98765432",
    "notes": "Please deliver before 5pm"
  }
}
```

**Error Response - Missing Fields (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Missing required fields: customer_id, total_amount"
}
```

---

### 4. Create Order Item

**POST** `/api/order_items`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| order_id | number | ✅ Yes | Order ID |
| product_id | number | ✅ Yes | Product ID |
| quantity | number | ✅ Yes | Quantity |
| price | number | ✅ Yes | Price per unit |

**Example Request:**
```json
{
  "order_id": 1,
  "product_id": 1,
  "quantity": 2,
  "price": 25.00
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "code": 201,
  "data": {
    "order_item_id": 1,
    "order_id": 1,
    "product_id": 1,
    "quantity": "2.00",
    "price": "25.00"
  }
}
```

**Error Response - Missing Fields (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Missing required fields: order_id, product_id, quantity, price"
}
```

---

### 5. Create Payment

**POST** `/api/payments`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| order_id | number | ✅ Yes | Order ID |
| payment_method | string | ✅ Yes | Payment method (e.g., credit_card, cash) |
| amount | number | ✅ Yes | Payment amount |
| transaction_id | string | No | Transaction reference ID |
| status | string | No | Status: `pending`, `completed`, `failed` (default: pending) |
| notes | string | No | Payment notes |

**Example Request:**
```json
{
  "order_id": 1,
  "payment_method": "credit_card",
  "amount": 150.00,
  "transaction_id": "TXN123456789",
  "status": "completed",
  "notes": "Visa ending 4242"
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "code": 201,
  "data": {
    "payment_id": 1,
    "order_id": 1,
    "payment_method": "credit_card",
    "amount": "150.00",
    "transaction_id": "TXN123456789",
    "payment_date": "2026-01-21T10:00:00.000Z",
    "status": "completed",
    "notes": "Visa ending 4242"
  }
}
```

**Error Response - Missing Fields (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Missing required fields: order_id, payment_method, amount"
}
```

---

### 6. Create Delivery

**POST** `/api/delivery`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| order_id | number | ✅ Yes | Order ID |
| delivery_date | date | No | Actual delivery date (YYYY-MM-DD) |
| estimated_delivery_date | date | No | Estimated delivery date |
| delivery_status | string | No | Status: `pending`, `in_transit`, `delivered` (default: pending) |
| delivery_partner | string | No | Delivery partner name |
| tracking_number | string | No | Tracking number |
| delivery_address | string | No | Delivery address |
| contact_phone | string | No | Contact phone number |

**Example Request:**
```json
{
  "order_id": 1,
  "delivery_date": null,
  "estimated_delivery_date": "2026-01-23",
  "delivery_status": "pending",
  "delivery_partner": "Express Delivery Co.",
  "tracking_number": "TRK987654321",
  "delivery_address": "456 Oak Street",
  "contact_phone": "98765432"
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "code": 201,
  "data": {
    "delivery_id": 1,
    "order_id": 1,
    "delivery_date": null,
    "estimated_delivery_date": "2026-01-23",
    "delivery_status": "pending",
    "delivery_partner": "Express Delivery Co.",
    "tracking_number": "TRK987654321",
    "delivery_address": "456 Oak Street",
    "contact_phone": "98765432"
  }
}
```

**Error Response - Missing Fields (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Missing required field: order_id"
}
```

---

### 7. Create Review

**POST** `/api/reviews`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| customer_id | number | ✅ Yes | Customer's user ID |
| product_id | number | ✅ Yes | Product ID |
| rating | number | ✅ Yes | Rating (1-5) |
| comment | string | No | Review comment |

**Example Request:**
```json
{
  "customer_id": 1,
  "product_id": 1,
  "rating": 5,
  "comment": "Excellent quality! Very fresh and tasty."
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "code": 201,
  "data": {
    "review_id": 1,
    "customer_id": 1,
    "product_id": 1,
    "rating": 5,
    "comment": "Excellent quality! Very fresh and tasty.",
    "review_date": "2026-01-21T10:00:00.000Z"
  }
}
```

**Error Response - Missing Fields (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Missing required fields: customer_id, product_id, rating"
}
```

**Error Response - Invalid Rating (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Rating must be between 1 and 5"
}
```

---

## Error Codes Summary

| Code | Description |
|------|-------------|
| 201 | Created Successfully |
| 400 | Bad Request (Missing fields, validation error, or database constraint violation) |
