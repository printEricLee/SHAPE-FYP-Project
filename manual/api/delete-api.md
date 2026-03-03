# DELETE API Documentation

Base URL: `http://localhost:8080`

---

## Response Format

### Success Response
```json
{
  "status": "success",
  "code": 200,
  "data": { ... }  // Returns the deleted record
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

### 1. Delete User

**DELETE** `/api/users/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | User ID |

**Example Request:**
```
DELETE /api/users/1
```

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
    "address": "123 Main Street",
    "avatar_url": null,
    "role": "customer",
    "is_active": true,
    "created_at": "2026-01-21T10:00:00.000Z",
    "updated_at": "2026-01-21T10:00:00.000Z"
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

**Error Response - Foreign Key Constraint (400):**
```json
{
  "status": "error",
  "code": 400,
  "err_message": "Database delete error: update or delete on table \"users\" violates foreign key constraint..."
}
```

> ⚠️ **Note:** Deleting a user will cascade delete related products (if farmer), orders, and reviews due to foreign key constraints.

---

### 2. Delete Product

**DELETE** `/api/products/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Product ID |

**Example Request:**
```
DELETE /api/products/1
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

> ⚠️ **Note:** Deleting a product will cascade delete related order_items and reviews.

---

### 3. Delete Order

**DELETE** `/api/orders/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Order ID |

**Example Request:**
```
DELETE /api/orders/1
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
    "status": "pending",
    "total_amount": "150.00",
    "shipping_address": "456 Oak Street",
    "shipping_phone": "98765432",
    "notes": null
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

> ⚠️ **Note:** Deleting an order will cascade delete related order_items, payments, and delivery records.

---

### 4. Delete Order Item

**DELETE** `/api/order_items/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Order Item ID |

**Example Request:**
```
DELETE /api/order_items/1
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
    "quantity": "2.00",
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

### 5. Delete Payment

**DELETE** `/api/payments/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Payment ID |

**Example Request:**
```
DELETE /api/payments/1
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
    "transaction_id": "TXN123456789",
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

### 6. Delete Delivery

**DELETE** `/api/delivery/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Delivery ID |

**Example Request:**
```
DELETE /api/delivery/1
```

**Success Response (200):**
```json
{
  "status": "success",
  "code": 200,
  "data": {
    "delivery_id": 1,
    "order_id": 1,
    "delivery_date": "2026-01-22",
    "estimated_delivery_date": "2026-01-23",
    "delivery_status": "delivered",
    "delivery_partner": "Express Delivery Co.",
    "tracking_number": "TRK987654321",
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

### 7. Delete Review

**DELETE** `/api/reviews/:id`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Review ID |

**Example Request:**
```
DELETE /api/reviews/1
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
    "rating": 5,
    "comment": "Excellent quality!",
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
| 200 | Deleted Successfully |
| 400 | Bad Request (Invalid ID or database constraint violation) |
| 404 | Not Found (Resource does not exist) |

---

## Cascade Delete Behavior

Due to foreign key constraints with `ON DELETE CASCADE`, deleting certain records will automatically delete related records:

| When Deleting | Also Deletes |
|---------------|--------------|
| User (farmer) | Products owned by farmer |
| User (customer) | Orders, Reviews |
| Product | Order Items, Reviews |
| Order | Order Items, Payments, Delivery |

> ⚠️ **Warning:** Be careful when deleting users, products, or orders as this will permanently remove all related data.
