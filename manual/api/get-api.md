# GET API Documentation

Base URL: `http://localhost:8080`

---

## Response Format

### Success Response
```json
{
  "status": "success",
  "code": 200,
  "data": { ... }
}
```

### Error Response
```json
{
  "status": "error",
  "code": 400 | 404 | 500,
  "err_message": "Error description"
}
```

---

## Endpoints

### 1. Health Check

**GET** `/`

Check if API is running.

**Response:**
```json
{
  "status": "success",
  "code": "0000",
  "data": "API is running"
}
```

---

## Users

### 2. Get All Users

**GET** `/api/users`

**Query Parameters (optional):**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Filter by user ID |
| role | string | Filter by role (customer, farmer, admin) |

**Example Requests:**
- `/api/users` - Get all users
- `/api/users?id=1` - Get user with ID 1
- `/api/users?role=farmer` - Get all farmers
- `/api/users?id=1&role=admin` - Get admin user with ID 1

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "user_id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "12345678",
      "address": "123 Main St",
      "avatar_url": null,
      "role": "customer",
      "is_active": true,
      "created_at": "2026-01-21T10:00:00.000Z",
      "updated_at": "2026-01-21T10:00:00.000Z"
    }
  ]
}
```

**Error Response (500):**
```json
{
  "status": "error",
  "code": 500,
  "err_message": "Database query error: ..."
}
```

---

### 3. Get User by ID

**GET** `/api/users/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | User ID |

**Example:** `/api/users/1`

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": {
    "user_id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "12345678",
    "address": "123 Main St",
    "avatar_url": null,
    "role": "customer",
    "is_active": true,
    "created_at": "2026-01-21T10:00:00.000Z",
    "updated_at": "2026-01-21T10:00:00.000Z"
  }
}
```

**Error Responses:**

*Invalid ID (400):*
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Invalid user ID"
}
```

*Not Found (404):*
```json
{
  "status": "error",
  "code": 404,
  "err_message": "User not found"
}
```

---

### 4. Get User Reviews

**GET** `/api/users/:id/reviews`

Get all orders for a specific user.

**Example:** `/api/users/1/reviews`

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "order_id": 1,
      "customer_id": 1,
      "order_date": "2026-01-21T10:00:00.000Z",
      "status": "pending",
      "total_amount": "100.00"
    }
  ]
}
```

---

## Products

### 5. Get All Products

**GET** `/api/products`

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "product_id": 1,
      "name": "Organic Tomatoes",
      "description": "Fresh organic tomatoes",
      "category": "fruit",
      "price": "25.00",
      "stock_quantity": "100.00",
      "unit": "kg",
      "image_url": null,
      "organic_certified": true,
      "is_available": true,
      "farmer_id": 2,
      "created_at": "2026-01-21T10:00:00.000Z",
      "updated_at": "2026-01-21T10:00:00.000Z"
    }
  ]
}
```

---

### 6. Get Product by ID

**GET** `/api/products/:id`

**Example:** `/api/products/1`

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": {
    "product_id": 1,
    "name": "Organic Tomatoes",
    "description": "Fresh organic tomatoes",
    "category": "fruit",
    "price": "25.00",
    "stock_quantity": "100.00",
    "unit": "kg",
    "image_url": null,
    "organic_certified": true,
    "is_available": true,
    "farmer_id": 2,
    "farmer_name": "Farmer Wong",
    "farmer_email": "wong@farm.com",
    "farmer_phone": "98765432",
    "created_at": "2026-01-21T10:00:00.000Z",
    "updated_at": "2026-01-21T10:00:00.000Z"
  }
}
```

**Error Responses:**

*Invalid ID (400):*
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Invalid product ID"
}
```

*Not Found (404):*
```json
{
  "status": "error",
  "code": 404,
  "err_message": "Product not found"
}
```

---

### 7. Get Products with Farmer Details

**GET** `/api/products/details`

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "product_id": 1,
      "name": "Organic Tomatoes",
      "farmer_name": "Farmer Wong",
      "farmer_email": "wong@farm.com",
      "farmer_phone": "98765432"
    }
  ]
}
```

---

## Orders

### 8. Get All Orders

**GET** `/api/orders`

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "order_id": 1,
      "customer_id": 1,
      "order_date": "2026-01-21T10:00:00.000Z",
      "status": "pending",
      "total_amount": "150.00",
      "shipping_address": "123 Main St",
      "shipping_phone": "12345678",
      "notes": null
    }
  ]
}
```

---

### 9. Get Orders with Details

**GET** `/api/orders/details`

Get orders with customer and delivery information.

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "order_id": 1,
      "customer_id": 1,
      "order_date": "2026-01-21T10:00:00.000Z",
      "status": "pending",
      "total_amount": "150.00",
      "customer_name": "John Doe",
      "customer_email": "john@example.com",
      "customer_phone": "12345678",
      "delivery_status": "pending",
      "delivery_date": null,
      "delivery_partner": "Express Delivery"
    }
  ]
}
```

---

## Order Items

### 10. Get All Order Items

**GET** `/api/order_items`

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "order_item_id": 1,
      "order_id": 1,
      "product_id": 1,
      "quantity": "2.00",
      "price": "50.00"
    }
  ]
}
```

---

### 11. Get Order Items with Details

**GET** `/api/order_items/details`

Get order items with order and product information.

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "order_item_id": 1,
      "order_id": 1,
      "product_id": 1,
      "quantity": "2.00",
      "price": "50.00",
      "order_date": "2026-01-21T10:00:00.000Z",
      "status": "pending",
      "product_name": "Organic Tomatoes",
      "category": "fruit",
      "product_price": "25.00",
      "unit": "kg"
    }
  ]
}
```

---

## Payments

### 12. Get All Payments

**GET** `/api/payments`

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "payment_id": 1,
      "order_id": 1,
      "payment_method": "credit_card",
      "amount": "150.00",
      "transaction_id": "TXN123456",
      "payment_date": "2026-01-21T10:00:00.000Z",
      "status": "completed",
      "notes": null
    }
  ]
}
```

---

## Delivery

### 13. Get All Deliveries

**GET** `/api/delivery`

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "delivery_id": 1,
      "order_id": 1,
      "delivery_date": "2026-01-22",
      "estimated_delivery_date": "2026-01-23",
      "delivery_status": "pending",
      "delivery_partner": "Express Delivery",
      "tracking_number": "TRK123456",
      "delivery_address": "123 Main St",
      "contact_phone": "12345678"
    }
  ]
}
```

---

## Reviews

### 14. Get All Reviews

**GET** `/api/reviews`

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "review_id": 1,
      "customer_id": 1,
      "product_id": 1,
      "rating": 5,
      "comment": "Excellent product!",
      "review_date": "2026-01-21T10:00:00.000Z"
    }
  ]
}
```

---

### 15. Get Reviews with Details

**GET** `/api/reviews/details`

Get reviews with customer and product information.

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": [
    {
      "review_id": 1,
      "customer_id": 1,
      "product_id": 1,
      "rating": 5,
      "comment": "Excellent product!",
      "customer_name": "John Doe",
      "customer_email": "john@example.com",
      "product_name": "Organic Tomatoes",
      "category": "fruit"
    }
  ]
}
```

---

## Error Codes Summary

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request (Invalid ID format) |
| 404 | Not Found (Resource does not exist) |
| 500 | Internal Server Error (Database error) |
