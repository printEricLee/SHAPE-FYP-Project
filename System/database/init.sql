-- ==========================================================
-- 1. Users
-- ==========================================================
CREATE TABLE users (
    user_id        SERIAL PRIMARY KEY,
    full_name      VARCHAR(150) NOT NULL,
    email          VARCHAR(255) NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,
    phone          VARCHAR(20),
    address_id     INT,
    role           VARCHAR(20) NOT NULL DEFAULT 'customer'
                     CHECK (role IN ('customer', 'farmer', 'admin')),
    is_active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================================
-- 2. Addresses (shipping / billing)
-- ==========================================================
CREATE TABLE addresses (
    address_id SERIAL PRIMARY KEY,
    street     VARCHAR(200) NOT NULL,
    city       VARCHAR(100) NOT NULL,
    state      VARCHAR(100),
    postal_code   VARCHAR(20),
    country    VARCHAR(100) NOT NULL DEFAULT 'Country',
    user_id    INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE
);

ALTER TABLE users
    ADD CONSTRAINT fk_users_address
    FOREIGN KEY (address_id) REFERENCES addresses(address_id) ON DELETE SET NULL;

-- ==========================================================
-- 3. Categories (e.g., leafy, root, fruit)
-- ==========================================================
CREATE TABLE categories (
    category_id   SERIAL PRIMARY KEY,
    name          VARCHAR(50) NOT NULL UNIQUE,
    description   TEXT
);

-- ==========================================================
-- 4. Products (vegetables / produce)
-- ==========================================================
CREATE TABLE products (
    product_id        SERIAL PRIMARY KEY,
    category_id       INT NOT NULL REFERENCES categories(category_id),
    name_en           VARCHAR(255) NOT NULL,
    name_tc           VARCHAR(255),
    name_sc           VARCHAR(255),
    description_en    TEXT,
    description_tc    TEXT,
    description_sc    TEXT,
    price             NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    unit              VARCHAR(20) NOT NULL CHECK (unit IN ('kg','bunch','piece')),
    stock_quantity    NUMERIC(10,2) NOT NULL DEFAULT 0
                     CHECK (stock_quantity >= 0),
    organic_certified BOOLEAN NOT NULL DEFAULT FALSE,
    cert_number       VARCHAR(50),
    cert_body         VARCHAR(150),
    cert_expiry       DATE,
    is_available      BOOLEAN NOT NULL DEFAULT TRUE,
    image_url         VARCHAR(500),
    created_by        INT REFERENCES users(user_id),
    created_at        TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================================
-- 5. Orders (customer purchases)
-- ==========================================================
CREATE TABLE orders (
    order_id               SERIAL PRIMARY KEY,
    customer_id            INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    shipping_address_id    INT NOT NULL REFERENCES addresses(address_id),
    order_date             TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status                 VARCHAR(20) NOT NULL DEFAULT 'pending'
                             CHECK (status IN ('pending','confirmed','delivered','cancelled')),
    total_amount           NUMERIC(12,2) NOT NULL DEFAULT 0
                             CHECK (total_amount >= 0),
    notes                  TEXT,
    created_at             TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at             TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================================
-- 6. Order_Items (line items of an order)
-- ==========================================================
CREATE TABLE order_items (
    order_item_id SERIAL PRIMARY KEY,
    order_id      INT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    product_id    INT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
    quantity      NUMERIC(10,2) NOT NULL CHECK (quantity > 0),
    unit_price    NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
    subtotal      NUMERIC(12,2) GENERATED ALWAYS AS
                     (quantity * unit_price) STORED
);

-- ==========================================================
-- 7. Payments (per order)
-- ==========================================================
CREATE TABLE payments (
    payment_id        SERIAL PRIMARY KEY,
    order_id          INT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    payment_method    VARCHAR(50) NOT NULL,               -- e.g., 'credit_card', 'cash'
    amount            NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    transaction_id    VARCHAR(100),                       -- provider txn reference
    payment_date      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status            VARCHAR(20) NOT NULL DEFAULT 'pending'
                         CHECK (status IN ('pending','completed','failed')),
    notes             TEXT
);

-- ==========================================================
-- 8. Deliveries (logistics)
-- ==========================================================
CREATE TABLE deliveries (
    delivery_id               SERIAL PRIMARY KEY,
    order_id                  INT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    shipping_address_id       INT NOT NULL REFERENCES addresses(address_id),
    delivery_date             DATE,
    estimated_delivery_date   DATE NOT NULL,
    delivery_status           VARCHAR(20) NOT NULL DEFAULT 'pending'
                                 CHECK (delivery_status IN ('pending','in_transit','delivered')),
    delivery_partner          VARCHAR(100),
    tracking_number           VARCHAR(100),
    delivery_address          TEXT,
    contact_phone             VARCHAR(20),
    notes                     TEXT
);

-- ==========================================================
-- 9. Reviews (product feedback)
-- ==========================================================
CREATE TABLE reviews (
    review_id       SERIAL PRIMARY KEY,
    customer_id     INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    product_id      INT NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
    rating          INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment         TEXT,
    review_date     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================================
-- 10. Indexes for performance (optional but recommended)
-- ==========================================================
CREATE INDEX idx_orders_customer      ON orders(customer_id);
CREATE INDEX idx_order_items_order    ON order_items(order_id);
CREATE INDEX idx_payments_order       ON payments(order_id);
CREATE INDEX idx_deliveries_order     ON deliveries(order_id);
CREATE INDEX idx_reviews_product      ON reviews(product_id);
CREATE INDEX idx_products_category    ON products(category_id);

-- ==========================================================
-- 11. Seed data
-- ==========================================================
\i /docker-entrypoint-initdb.d/test_data/users.sql
\i /docker-entrypoint-initdb.d/test_data/addresses.sql
\i /docker-entrypoint-initdb.d/test_data/categories.sql
\i /docker-entrypoint-initdb.d/test_data/products.sql
\i /docker-entrypoint-initdb.d/test_data/orders.sql
\i /docker-entrypoint-initdb.d/test_data/order_items.sql
\i /docker-entrypoint-initdb.d/test_data/payments.sql
\i /docker-entrypoint-initdb.d/test_data/delivery.sql
\i /docker-entrypoint-initdb.d/test_data/reviews.sql

SELECT setval(pg_get_serial_sequence('users', 'user_id'), COALESCE((SELECT MAX(user_id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('addresses', 'address_id'), COALESCE((SELECT MAX(address_id) FROM addresses), 1));
SELECT setval(pg_get_serial_sequence('categories', 'category_id'), COALESCE((SELECT MAX(category_id) FROM categories), 1));
SELECT setval(pg_get_serial_sequence('products', 'product_id'), COALESCE((SELECT MAX(product_id) FROM products), 1));
SELECT setval(pg_get_serial_sequence('orders', 'order_id'), COALESCE((SELECT MAX(order_id) FROM orders), 1));
SELECT setval(pg_get_serial_sequence('order_items', 'order_item_id'), COALESCE((SELECT MAX(order_item_id) FROM order_items), 1));
SELECT setval(pg_get_serial_sequence('payments', 'payment_id'), COALESCE((SELECT MAX(payment_id) FROM payments), 1));
SELECT setval(pg_get_serial_sequence('deliveries', 'delivery_id'), COALESCE((SELECT MAX(delivery_id) FROM deliveries), 1));
SELECT setval(pg_get_serial_sequence('reviews', 'review_id'), COALESCE((SELECT MAX(review_id) FROM reviews), 1));

-- ==========================================================
-- Database initialization complete!
-- ==========================================================
SELECT 'Database initialized successfully!' AS status;
SELECT 'Users: ' || COUNT(*) FROM users;
SELECT 'Addresses: ' || COUNT(*) FROM addresses;
SELECT 'Categories: ' || COUNT(*) FROM categories;
SELECT 'Products: ' || COUNT(*) FROM products;
SELECT 'Orders: ' || COUNT(*) FROM orders;
SELECT 'Order Items: ' || COUNT(*) FROM order_items;
SELECT 'Payments: ' || COUNT(*) FROM payments;
SELECT 'Deliveries: ' || COUNT(*) FROM deliveries;
SELECT 'Reviews: ' || COUNT(*) FROM reviews;
