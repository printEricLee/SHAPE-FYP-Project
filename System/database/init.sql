-- Table: Users
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL DEFAULT 'password123',
    phone VARCHAR(20),
    address TEXT,
    avatar_url VARCHAR(500),
    role VARCHAR(20) NOT NULL CHECK (role IN ('customer', 'farmer', 'admin')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS farm (
    Accredit_no VARCHAR(20) PRIMARY KEY,
    Area_dc VARCHAR(100) NOT NULL,
    HK80Grid_E VARCHAR(20) NOT NULL,
    HK80Grid_N VARCHAR(20) NOT NULL,
    GeometryLongitude DECIMAL(11, 8),
    GeometryLatitude DECIMAL(10, 8)
);

-- Table: Products
CREATE TABLE IF NOT EXISTS products (
    product_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(20) CHECK (category IN ('leafy', 'root', 'fruit')),
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0,
    unit VARCHAR(20) NOT NULL CHECK (unit IN ('kg', 'bunch')),
    image_url VARCHAR(500),
    organic_certified BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    farmer_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_products_farmer FOREIGN KEY (farmer_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Table: Orders
CREATE TABLE IF NOT EXISTS orders (
    order_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'delivered')),
    total_amount DECIMAL(10, 2) NOT NULL,
    shipping_address TEXT,
    shipping_phone VARCHAR(20),
    notes TEXT,
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Table: Order_Items
CREATE TABLE IF NOT EXISTS order_items (
    order_item_id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- Table: Payments
CREATE TABLE IF NOT EXISTS payments (
    payment_id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    transaction_id VARCHAR(100),
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
    notes TEXT,
    CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
);

-- Table: Delivery
CREATE TABLE IF NOT EXISTS delivery (
    delivery_id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    delivery_date DATE,
    estimated_delivery_date DATE,
    delivery_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'in_transit', 'delivered')),
    delivery_partner VARCHAR(100),
    tracking_number VARCHAR(100),
    delivery_address TEXT,
    contact_phone VARCHAR(20),
    CONSTRAINT fk_delivery_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
);

-- Table: Reviews
CREATE TABLE IF NOT EXISTS reviews (
    review_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL,
    product_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    review_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reviews_customer FOREIGN KEY (customer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- ============================================
-- 1. Create and populate Users table
-- ============================================
\i /docker-entrypoint-initdb.d/test_data/users.sql

-- ============================================
-- 3. Create and populate Products table
-- ============================================
\i /docker-entrypoint-initdb.d/test_data/products.sql

-- ============================================
-- 4. Create and populate Orders table
-- ============================================
\i /docker-entrypoint-initdb.d/test_data/orders.sql

-- ============================================
-- 5. Create and populate Order Items table
-- ============================================
\i /docker-entrypoint-initdb.d/test_data/order_items.sql

-- ============================================
-- 6. Create and populate Payments table
-- ============================================
\i /docker-entrypoint-initdb.d/test_data/payments.sql

-- ============================================
-- 7. Create and populate Delivery table
-- ============================================
\i /docker-entrypoint-initdb.d/test_data/delivery.sql

-- ============================================
-- 8. Create and populate Reviews table
-- ============================================
\i /docker-entrypoint-initdb.d/test_data/reviews.sql

-- ============================================
-- Database initialization complete!
-- ============================================
SELECT 'Database initialized successfully!' AS status;
SELECT 'Users: ' || COUNT(*) FROM users;
SELECT 'Products: ' || COUNT(*) FROM products;
SELECT 'Orders: ' || COUNT(*) FROM orders;
SELECT 'Order Items: ' || COUNT(*) FROM order_items;
SELECT 'Payments: ' || COUNT(*) FROM payments;
SELECT 'Delivery: ' || COUNT(*) FROM delivery;
SELECT 'Reviews: ' || COUNT(*) FROM reviews;
