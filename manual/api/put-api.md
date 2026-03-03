# PUT API Documentation

Base URL: `http://localhost:8080`

**Content-Type:** `application/json`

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
  "code": 400 | 404,
  "err_message": "Error description"
}
```

---

## Endpoints

### 1. Update User

**PUT** `/api/users/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | User ID |

**Request Body (all fields optional):**
| Field | Type | Description |
|-------|------|-------------|
| name | string | User's full name |
| email | string | User's email |
| phone | string | Phone number |
| role | string | User role: `customer`, `farmer`, `admin` |
| password | string | Password |
| address | string | User's address |
| avatar_url | string | Avatar image URL |
| is_active | boolean | Account active status |

**Example Request:**
```
PUT /api/users/1
```
```json
{
  "name": "John Smith",
  "phone": "87654321",
  "address": "789 New Street"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": {
    "user_id": 1,
    "name": "John Smith",
    "email": "john@example.com",
    "phone": "87654321",
    "address": "789 New Street",
    "avatar_url": null,
    "role": "customer",
    "is_active": true,
    "created_at": "2026-01-21T10:00:00.000Z",
    "updated_at": "2026-01-21T12:00:00.000Z"
  }
}
```

**Error Response - Invalid ID (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Invalid user ID"
}
```

**Error Response - Not Found (404):**
```json
{
  "status": "error",
  "code": 404,
  "err_message": "User not found"
}
```

---

### 2. Update Product

**PUT** `/api/products/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Product ID |

**Request Body (all fields optional):**
| Field | Type | Description |
|-------|------|-------------|
| farmer_id | number | Farmer's user ID |
| name | string | Product name |
| description | string | Product description |
| category | string | Category: `leafy`, `root`, `fruit` |
| price | number | Product price |
| stock_quantity | number | Stock quantity |
| unit | string | Unit: `kg` or `bunch` |
| image_url | string | Product image URL |
| organic_certified | boolean | Organic certification status |
| is_available | boolean | Product availability |

**Example Request:**
```
PUT /api/products/1
```
```json
{
  "price": 30.00,
  "stock_quantity": 80,
  "is_available": true
}
```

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
    "price": "30.00",
    "stock_quantity": "80.00",
    "unit": "kg",
    "image_url": null,
    "organic_certified": true,
    "is_available": true,
    "farmer_id": 2,
    "created_at": "2026-01-21T10:00:00.000Z",
    "updated_at": "2026-01-21T12:00:00.000Z"
  }
}
```

**Error Response - Invalid ID (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Invalid product ID"
}
```

**Error Response - Not Found (404):**
```json
{
  "status": "error",
  "code": 404,
  "err_message": "Product not found"
}
```

---

### 3. Update Order

**PUT** `/api/orders/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Order ID |

**Request Body (all fields optional):**
| Field | Type | Description |
|-------|------|-------------|
| customer_id | number | Customer's user ID |
| status | string | Status: `pending`, `confirmed`, `delivered` |
| total_amount | number | Order total amount |
| shipping_address | string | Shipping address |
| shipping_phone | string | Shipping contact phone |
| notes | string | Order notes |

**Example Request:**
```
PUT /api/orders/1
```
```json
{
  "status": "confirmed",
  "notes": "Customer confirmed delivery time"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": {
    "order_id": 1,
    "customer_id": 1,
    "order_date": "2026-01-21T10:00:00.000Z",
    "status": "confirmed",
    "total_amount": "150.00",
    "shipping_address": "456 Oak Street",
    "shipping_phone": "98765432",
    "notes": "Customer confirmed delivery time"
  }
}
```

**Error Response - Invalid ID (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Invalid order ID"
}
```

**Error Response - Not Found (404):**
```json
{
  "status": "error",
  "code": 404,
  "err_message": "Order not found"
}
```

---

### 4. Update Order Item

**PUT** `/api/order_items/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Order Item ID |

**Request Body (all fields optional):**
| Field | Type | Description |
|-------|------|-------------|
| order_id | number | Order ID |
| product_id | number | Product ID |
| quantity | number | Quantity |
| price | number | Price per unit |

**Example Request:**
```
PUT /api/order_items/1
```
```json
{
  "quantity": 3,
  "price": 25.00
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": {
    "order_item_id": 1,
    "order_id": 1,
    "product_id": 1,
    "quantity": "3.00",
    "price": "25.00"
  }
}
```

**Error Response - Invalid ID (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Invalid order item ID"
}
```

**Error Response - Not Found (404):**
```json
{
  "status": "error",
  "code": 404,
  "err_message": "Order item not found"
}
```

---

### 5. Update Payment

**PUT** `/api/payments/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Payment ID |

**Request Body (all fields optional):**
| Field | Type | Description |
|-------|------|-------------|
| order_id | number | Order ID |
| payment_method | string | Payment method |
| amount | number | Payment amount |
| transaction_id | string | Transaction reference ID |
| status | string | Status: `pending`, `completed`, `failed` |
| notes | string | Payment notes |

**Example Request:**
```
PUT /api/payments/1
```
```json
{
  "status": "completed",
  "transaction_id": "TXN999888777"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": {
    "payment_id": 1,
    "order_id": 1,
    "payment_method": "credit_card",
    "amount": "150.00",
    "transaction_id": "TXN999888777",
    "payment_date": "2026-01-21T10:00:00.000Z",
    "status": "completed",
    "notes": null
  }
}
```

**Error Response - Invalid ID (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Invalid payment ID"
}
```

**Error Response - Not Found (404):**
```json
{
  "status": "error",
  "code": 404,
  "err_message": "Payment not found"
}
```

---

### 6. Update Delivery

**PUT** `/api/delivery/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Delivery ID |

**Request Body (all fields optional):**
| Field | Type | Description |
|-------|------|-------------|
| order_id | number | Order ID |
| delivery_date | date | Actual delivery date (YYYY-MM-DD) |
| estimated_delivery_date | date | Estimated delivery date |
| delivery_status | string | Status: `pending`, `in_transit`, `delivered` |
| delivery_partner | string | Delivery partner name |
| tracking_number | string | Tracking number |
| delivery_address | string | Delivery address |
| contact_phone | string | Contact phone number |

**Example Request:**
```
PUT /api/delivery/1
```
```json
{
  "delivery_status": "in_transit",
  "tracking_number": "TRK111222333"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": {
    "delivery_id": 1,
    "order_id": 1,
    "delivery_date": null,
    "estimated_delivery_date": "2026-01-23",
    "delivery_status": "in_transit",
    "delivery_partner": "Express Delivery Co.",
    "tracking_number": "TRK111222333",
    "delivery_address": "456 Oak Street",
    "contact_phone": "98765432"
  }
}
```

**Error Response - Invalid ID (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Invalid delivery ID"
}
```

**Error Response - Not Found (404):**
```json
{
  "status": "error",
  "code": 404,
  "err_message": "Delivery not found"
}
```

---

### 7. Update Review

**PUT** `/api/reviews/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Review ID |

**Request Body (all fields optional):**
| Field | Type | Description |
|-------|------|-------------|
| customer_id | number | Customer's user ID |
| product_id | number | Product ID |
| rating | number | Rating (1-5) |
| comment | string | Review comment |

**Example Request:**
```
PUT /api/reviews/1
```
```json
{
  "rating": 4,
  "comment": "Good product, but delivery was slow."
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": {
    "review_id": 1,
    "customer_id": 1,
    "product_id": 1,
    "rating": 4,
    "comment": "Good product, but delivery was slow.",
    "review_date": "2026-01-21T10:00:00.000Z"
  }
}
```

**Error Response - Invalid ID (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Invalid review ID"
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

**Error Response - Not Found (404):**
```json
{
  "status": "error",
  "code": 404,
  "err_message": "Review not found"
}
```

---

## Error Codes Summary

| Code | Description |
|------|-------------|
| 200 | Updated Successfully |
| 400 | Bad Request (Invalid ID, validation error, or database constraint violation) |
| 404 | Not Found (Resource does not exist) |
