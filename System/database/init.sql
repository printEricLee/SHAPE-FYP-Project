-- ==============================
-- Table: Users
-- ==============================
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL CHECK (role IN ('customer', 'farmer', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==============================
-- Table: Products
-- ==============================
CREATE TABLE IF NOT EXISTS products (
    product_id SERIAL PRIMARY KEY,
    farmer_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(20) CHECK (category IN ('leafy', 'root', 'fruit')),
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0,
    unit VARCHAR(20) NOT NULL CHECK (unit IN ('kg', 'bunch')),
    organic_certified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_products_farmer FOREIGN KEY (farmer_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ==============================
-- Table: Orders
-- ==============================
CREATE TABLE IF NOT EXISTS orders (
    order_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'delivered')),
    total_amount DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ==============================
-- Table: Order_Items
-- ==============================
CREATE TABLE IF NOT EXISTS order_items (
    order_item_id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- ==============================
-- Table: Payments
-- ==============================
CREATE TABLE IF NOT EXISTS payments (
    payment_id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
    CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
);

-- ==============================
-- Table: Delivery
-- ==============================
CREATE TABLE IF NOT EXISTS delivery (
    delivery_id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    delivery_date DATE,
    delivery_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'in_transit', 'delivered')),
    delivery_partner VARCHAR(100),
    CONSTRAINT fk_delivery_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
);

-- ==============================
-- Table: Reviews
-- ==============================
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

-- ==============================
-- Create Indexes for Performance
-- ==============================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_products_farmer ON products(farmer_id);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);
CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_delivery_order ON delivery(order_id);
CREATE INDEX idx_reviews_customer ON reviews(customer_id);
CREATE INDEX idx_reviews_product ON reviews(product_id);











-- ==============================
-- Insert Test Data
-- ==============================
-- Insert Test Users (Customers, Farmers, and Admin)
INSERT INTO users (name, email, phone, role) VALUES
    ('John Smith', 'john.smith@example.com', '91234567', 'customer'),
    ('Mary Johnson', 'mary.johnson@example.com', '91234568', 'customer'),
    ('David Lee', 'david.lee@example.com', '91234569', 'customer'),
    ('Tom Chen', 'tom.chen@example.com', '91234570', 'farmer'),
    ('Sarah Wong', 'sarah.wong@example.com', '91234571', 'farmer'),
    ('Michael Tan', 'michael.tan@example.com', '91234572', 'farmer'),
    ('Admin User', 'admin@veggie-platform.com', '91234573', 'admin');

-- Insert Test Products (Various Organic Vegetables)
INSERT INTO products (farmer_id, name, category, price, stock_quantity, unit, organic_certified) VALUES
    (4, 'Fresh Spinach', 'leafy', 3.50, 50.00, 'bunch', TRUE),
    (4, 'Organic Lettuce', 'leafy', 4.00, 45.00, 'bunch', TRUE),
    (4, 'Chinese Cabbage', 'leafy', 2.80, 60.00, 'kg', TRUE),
    (5, 'Sweet Potato', 'root', 3.20, 100.00, 'kg', TRUE),
    (5, 'Carrot', 'root', 2.50, 80.00, 'kg', TRUE),
    (5, 'Radish', 'root', 2.00, 70.00, 'kg', FALSE),
    (6, 'Cherry Tomatoes', 'fruit', 5.50, 40.00, 'kg', TRUE),
    (6, 'Bell Peppers', 'fruit', 6.00, 35.00, 'kg', TRUE),
    (6, 'Cucumbers', 'fruit', 3.80, 55.00, 'kg', FALSE),
    (4, 'Kale', 'leafy', 4.50, 30.00, 'bunch', TRUE);

-- Insert Test Orders
INSERT INTO orders (customer_id, order_date, status, total_amount) VALUES
    (1, '2026-01-05 10:30:00', 'delivered', 25.50),
    (2, '2026-01-06 14:15:00', 'confirmed', 42.80),
    (3, '2026-01-07 09:45:00', 'pending', 18.60),
    (1, '2026-01-08 16:20:00', 'confirmed', 31.20),
    (2, '2026-01-09 11:00:00', 'pending', 15.00);

-- Insert Test Order Items
INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
    (1, 1, 2.00, 3.50),
    (1, 4, 5.00, 3.20),
    (1, 7, 1.00, 5.50),
    (2, 2, 3.00, 4.00),
    (2, 5, 10.00, 2.50),
    (2, 8, 1.50, 6.00),
    (3, 3, 5.00, 2.80),
    (3, 9, 1.00, 3.80),
    (4, 10, 4.00, 4.50),
    (4, 6, 5.00, 2.00),
    (5, 1, 3.00, 3.50),
    (5, 5, 2.00, 2.50);

-- Insert Test Payments
INSERT INTO payments (order_id, payment_method, amount, payment_date, status) VALUES
    (1, 'Credit Card', 25.50, '2026-01-05 10:35:00', 'completed'),
    (2, 'PayNow', 42.80, '2026-01-06 14:20:00', 'completed'),
    (3, 'Credit Card', 18.60, '2026-01-07 09:50:00', 'pending'),
    (4, 'Debit Card', 31.20, '2026-01-08 16:25:00', 'completed'),
    (5, 'PayNow', 15.00, '2026-01-09 11:05:00', 'pending');

-- Insert Test Delivery Records
INSERT INTO delivery (order_id, delivery_date, delivery_status, delivery_partner) VALUES
    (1, '2026-01-06', 'delivered', 'GrabExpress'),
    (2, '2026-01-08', 'in_transit', 'Lalamove'),
    (3, NULL, 'pending', NULL),
    (4, '2026-01-10', 'in_transit', 'GrabExpress'),
    (5, NULL, 'pending', NULL);

-- Insert Test Reviews
INSERT INTO reviews (customer_id, product_id, rating, comment, review_date) VALUES
    (1, 1, 5, 'Very fresh and crispy spinach! Great quality.', '2026-01-07 10:00:00'),
    (1, 4, 4, 'Sweet potatoes were good, but a bit small.', '2026-01-07 10:05:00'),
    (1, 7, 5, 'Best cherry tomatoes I have tasted!', '2026-01-07 10:10:00'),
    (2, 2, 5, 'Organic lettuce is fantastic. Will order again.', '2026-01-08 15:00:00'),
    (2, 5, 4, 'Carrots are fresh and crunchy.', '2026-01-08 15:05:00'),
    (3, 3, 3, 'Cabbage was okay, nothing special.', '2026-01-08 08:30:00');
