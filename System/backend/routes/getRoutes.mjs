function setupGetRoutes(server, conn, message) {

    // Health check route
    server.get('/',
        (req, res) => {
            res.send(message('success', '0000', null, 'API is running'));
            res.end();
        }
    );

    // /api/users
    // /api/users?user_id=1
    // /api/users?role='admin'
    // /api/users?user_id=1&role='admin'
    server.get('/api/users',
        (req, res) => {
            let sql = `SELECT * FROM users`;
            const { id, role } = req.query;
            const conditions = [];
            const values = [];

            if (id && !isNaN(parseInt(id, 10))) {
                values.push(parseInt(id, 10));
                conditions.push(`user_id = $${values.length}`);
            }

            if (role) {
                values.push(role);
                conditions.push(`role = $${values.length}`);
            }

            if (conditions.length > 0) {
                sql += ' WHERE ' + conditions.join(' AND ');
            } 

            console.log('Executing user query:', sql);

            conn.query(sql, values,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }

                });
        }
    );

    // Get user by ID
    // /api/users/1
    server.get('/api/users/:id',
        (req, res) => {
            const userId = parseInt(req.params.id, 10);

            if (isNaN(userId)) {
                res.send(message('error', 400, 'Invalid user ID'));
                res.end();
                return;
            }

            const sql = `SELECT * FROM users WHERE user_id = $1`;

            console.log('Executing user by id query:', sql);

            conn.query(sql, [userId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else if (result.rows.length === 0) {
                        res.send(message('error', 404, 'User not found'));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows[0]));
                        res.end();
                        return;
                    }
                });
        }
    );

    server.get('/api/users/:id/reviews',
        (req, res) => {
            const userId = parseInt(req.params.id, 10);

            if (isNaN(userId)) {
                res.send(message('error', 400, 'Invalid user ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT r.*, p.name AS product_name, c.name AS category
                FROM reviews r
                JOIN products p ON r.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id
                WHERE r.customer_id = $1
                ORDER BY r.review_date DESC;
            `;

            console.log('Executing user reviews query:', sql);

            conn.query(sql, [userId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                    return;
                });
        });

    // Get all products
    server.get('/api/products',
        (req, res) => {
            const sql = `SELECT * FROM products;`;

            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }

                });
        }
    );

    // Get all orders
    server.get('/api/orders',
        (req, res) => {
            const sql = `SELECT * FROM orders;`;

            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }

                });
        }
    );

    // Orders with customer and delivery info
    server.get('/api/orders/details',
        (req, res) => {
            const sql = `
                SELECT o.*, 
                       u.full_name AS customer_name, u.email AS customer_email, u.phone AS customer_phone,
                       d.delivery_status, d.delivery_date, d.delivery_partner
                FROM orders o
                JOIN users u ON o.customer_id = u.user_id
                LEFT JOIN deliveries d ON d.order_id = o.order_id;
            `;

            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }
                });
        }
    );

    // Get all order_items
    server.get('/api/order_items',
        (req, res) => {
            const sql = `SELECT * FROM order_items;`;

            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }

                });
        }
    );

    // Order items with order and product info
    server.get('/api/order_items/details',
        (req, res) => {
            const sql = `
                SELECT oi.*, 
                       o.order_date, o.status,
                       p.name AS product_name, c.name AS category, p.price AS product_price, p.unit
                FROM order_items oi
                JOIN orders o ON oi.order_id = o.order_id
                JOIN products p ON oi.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id;
            `;

            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }
                });
        }
    );

    // Get all payments
    server.get('/api/payments',
        (req, res) => {
            const sql = `SELECT * FROM payments;`;

            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }

                });
        }
    );

    // Get all delivery
    server.get('/api/delivery',
        (req, res) => {
            const sql = `SELECT * FROM deliveries;`;

            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }

                });
        }
    );

    // Get all reviews
    server.get('/api/reviews',
        (req, res) => {
            const sql = `SELECT * FROM reviews;`;

            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }

                });
        }
    );

    // Products with farmer info
    server.get('/api/products/details',
        (req, res) => {
            const sql = `
                SELECT p.*, c.name AS category
                FROM products p
                JOIN categories c ON p.category_id = c.category_id;
            `;

            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }
                });
        }
    );

    // Reviews with customer and product info
    server.get('/api/reviews/details',
        (req, res) => {
            const sql = `
                SELECT r.*, 
                       u.full_name AS customer_name, u.email AS customer_email,
                       p.name AS product_name, c.name AS category
                FROM reviews r
                JOIN users u ON r.customer_id = u.user_id
                JOIN products p ON r.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id;
            `;

            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows));
                        res.end();
                        return;
                    }
                });
        }
    );

    // ==================== SINGLE RESOURCE BY ID ====================

    // Get single product by ID
    server.get('/api/products/:id',
        (req, res) => {
            const productId = parseInt(req.params.id, 10);
            if (isNaN(productId)) {
                res.send(message('error', 400, 'Invalid product ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT p.*, c.name AS category
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                WHERE p.product_id = $1;
            `;
            conn.query(sql, [productId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    if (result.rows.length === 0) {
                        res.send(message('error', 404, 'Product not found'));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows[0]));
                    res.end();
                });
        }
    );

    // Get single order by ID with full details
    server.get('/api/orders/:id',
        (req, res) => {
            const orderId = parseInt(req.params.id, 10);
            if (isNaN(orderId)) {
                res.send(message('error', 400, 'Invalid order ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT o.*, 
                       u.full_name AS customer_name, u.email AS customer_email, u.phone AS customer_phone,
                       d.delivery_status, d.delivery_date, d.delivery_partner, d.tracking_number
                FROM orders o
                JOIN users u ON o.customer_id = u.user_id
                LEFT JOIN deliveries d ON d.order_id = o.order_id
                WHERE o.order_id = $1;
            `;
            conn.query(sql, [orderId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    if (result.rows.length === 0) {
                        res.send(message('error', 404, 'Order not found'));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows[0]));
                    res.end();
                });
        }
    );

    // Get order items for a specific order
    server.get('/api/orders/:id/items',
        (req, res) => {
            const orderId = parseInt(req.params.id, 10);
            if (isNaN(orderId)) {
                res.send(message('error', 400, 'Invalid order ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT oi.*, p.name AS product_name, c.name AS category, p.unit, p.image_url
                FROM order_items oi
                JOIN products p ON oi.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id
                WHERE oi.order_id = $1;
            `;
            conn.query(sql, [orderId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get payment for a specific order
    server.get('/api/orders/:id/payment',
        (req, res) => {
            const orderId = parseInt(req.params.id, 10);
            if (isNaN(orderId)) {
                res.send(message('error', 400, 'Invalid order ID'));
                res.end();
                return;
            }

            const sql = `SELECT * FROM payments WHERE order_id = $1;`;
            conn.query(sql, [orderId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get delivery info for a specific order
    server.get('/api/orders/:id/delivery',
        (req, res) => {
            const orderId = parseInt(req.params.id, 10);
            if (isNaN(orderId)) {
                res.send(message('error', 400, 'Invalid order ID'));
                res.end();
                return;
            }

            const sql = `SELECT * FROM deliveries WHERE order_id = $1;`;
            conn.query(sql, [orderId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    if (result.rows.length === 0) {
                        res.send(message('error', 404, 'Delivery info not found'));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows[0]));
                    res.end();
                });
        }
    );

    // ==================== FILTER & SEARCH APIs ====================

    // Get products by category
    server.get('/api/products/category/:category',
        (req, res) => {
            const category = req.params.category;
            const validCategories = ['leafy', 'root', 'fruit'];
            
            if (!validCategories.includes(category)) {
                res.send(message('error', 400, 'Invalid category. Must be: leafy, root, or fruit'));
                res.end();
                return;
            }

            const sql = `
                SELECT p.*, c.name AS category
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                WHERE c.name = $1 AND p.is_available = true;
            `;
            conn.query(sql, [category],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get products by farmer
    server.get('/api/farmers/:id/products',
        (req, res) => {
            res.send(message('error', 501, 'Farmer products not available: products are not linked to farmers in the current schema.'));
            res.end();
        }
    );

    // Get orders by customer
    server.get('/api/customers/:id/orders',
        (req, res) => {
            const customerId = parseInt(req.params.id, 10);
            if (isNaN(customerId)) {
                res.send(message('error', 400, 'Invalid customer ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT o.*, d.delivery_status, d.delivery_date
                FROM orders o
                LEFT JOIN deliveries d ON o.order_id = d.order_id
                WHERE o.customer_id = $1
                ORDER BY o.order_date DESC;
            `;
            conn.query(sql, [customerId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get orders by status
    server.get('/api/orders/status/:status',
        (req, res) => {
            const status = req.params.status;
            const validStatuses = ['pending', 'confirmed', 'delivered', 'cancelled'];
            
            if (!validStatuses.includes(status)) {
                res.send(message('error', 400, 'Invalid status. Must be: pending, confirmed, delivered, or cancelled'));
                res.end();
                return;
            }

            const sql = `
                SELECT o.*, u.full_name AS customer_name, u.phone AS customer_phone
                FROM orders o
                JOIN users u ON o.customer_id = u.user_id
                WHERE o.status = $1
                ORDER BY o.order_date DESC;
            `;
            conn.query(sql, [status],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get deliveries by status
    server.get('/api/delivery/status/:status',
        (req, res) => {
            const status = req.params.status;
            const validStatuses = ['pending', 'in_transit', 'delivered'];
            
            if (!validStatuses.includes(status)) {
                res.send(message('error', 400, 'Invalid status. Must be: pending, in_transit, or delivered'));
                res.end();
                return;
            }

            const sql = `
                SELECT d.*, o.total_amount, u.full_name AS customer_name, u.phone AS customer_phone
                FROM deliveries d
                JOIN orders o ON d.order_id = o.order_id
                JOIN users u ON o.customer_id = u.user_id
                WHERE d.delivery_status = $1
                ORDER BY d.estimated_delivery_date;
            `;
            conn.query(sql, [status],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Search products by name
    server.get('/api/products/search/:keyword',
        (req, res) => {
            const keyword = req.params.keyword;
            const sql = `
                SELECT * FROM products 
                WHERE (LOWER(name) LIKE LOWER($1) OR LOWER(description) LIKE LOWER($1))
                AND is_available = true;
            `;
            conn.query(sql, [`%${keyword}%`],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get reviews for a specific product
    server.get('/api/products/:id/reviews',
        (req, res) => {
            const productId = parseInt(req.params.id, 10);
            if (isNaN(productId)) {
                res.send(message('error', 400, 'Invalid product ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT r.*, u.full_name AS customer_name
                FROM reviews r
                JOIN users u ON r.customer_id = u.user_id
                WHERE r.product_id = $1
                ORDER BY r.review_date DESC;
            `;
            conn.query(sql, [productId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get organic certified products
    server.get('/api/products/organic',
        (req, res) => {
            const sql = `SELECT * FROM products WHERE organic_certified = true AND is_available = true;`;
            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get available products (in stock)
    server.get('/api/products/available',
        (req, res) => {
            const sql = `SELECT * FROM products WHERE is_available = true AND stock_quantity > 0;`;
            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // ==================== STATISTICS & DASHBOARD APIs ====================

    // Get dashboard statistics
    server.get('/api/stats/dashboard',
        (req, res) => {
            const sql = `
                SELECT 
                    (SELECT COUNT(*) FROM users WHERE role = 'customer') AS total_customers,
                    (SELECT COUNT(*) FROM users WHERE role = 'farmer') AS total_farmers,
                    (SELECT COUNT(*) FROM products WHERE is_available = true) AS total_products,
                    (SELECT COUNT(*) FROM orders) AS total_orders,
                    (SELECT COALESCE(SUM(total_amount), 0) FROM orders) AS total_revenue,
                    (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pending_orders,
                    (SELECT COUNT(*) FROM deliveries WHERE delivery_status = 'in_transit') AS in_transit_deliveries;
            `;
            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows[0]));
                    res.end();
                });
        }
    );

    // Get sales statistics by date range
    server.get('/api/stats/sales',
        (req, res) => {
            const { start_date, end_date } = req.query;
            let sql = `
                SELECT 
                    DATE(order_date) AS date,
                    COUNT(*) AS order_count,
                    SUM(total_amount) AS daily_revenue
                FROM orders
            `;
            const values = [];
            const conditions = [];

            if (start_date) {
                values.push(start_date);
                conditions.push(`order_date >= $${values.length}`);
            }
            if (end_date) {
                values.push(end_date);
                conditions.push(`order_date <= $${values.length}`);
            }

            if (conditions.length > 0) {
                sql += ' WHERE ' + conditions.join(' AND ');
            }

            sql += ' GROUP BY DATE(order_date) ORDER BY date DESC;';

            conn.query(sql, values,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get top selling products
    server.get('/api/stats/top-products',
        (req, res) => {
            const limit = parseInt(req.query.limit, 10) || 10;
            const sql = `
                SELECT p.product_id, p.name, c.name AS category, p.price, p.unit,
                       COUNT(oi.order_item_id) AS order_count,
                       SUM(oi.quantity) AS total_quantity_sold,
                       SUM(oi.unit_price * oi.quantity) AS total_revenue
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                JOIN order_items oi ON p.product_id = oi.product_id
                GROUP BY p.product_id, p.name, c.name, p.price, p.unit
                ORDER BY total_quantity_sold DESC
                LIMIT $1;
            `;
            conn.query(sql, [limit],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get product rating statistics
    server.get('/api/stats/product-ratings',
        (req, res) => {
            const sql = `
                SELECT p.product_id, p.name, c.name AS category,
                       COUNT(r.review_id) AS review_count,
                       ROUND(AVG(r.rating), 2) AS average_rating
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                LEFT JOIN reviews r ON p.product_id = r.product_id
                GROUP BY p.product_id, p.name, c.name
                ORDER BY average_rating DESC NULLS LAST;
            `;
            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get farmer sales statistics
    server.get('/api/stats/farmer-sales',
        (req, res) => {
            res.send(message('error', 501, 'Farmer sales statistics unavailable: products are not linked to farmers in the current schema.'));
            res.end();
        }
    );

    // Get order statistics by status
    server.get('/api/stats/orders-by-status',
        (req, res) => {
            const sql = `
                SELECT status, COUNT(*) AS count, SUM(total_amount) AS total_amount
                FROM orders
                GROUP BY status;
            `;
            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get payment statistics
    server.get('/api/stats/payments',
        (req, res) => {
            const sql = `
                SELECT payment_method, status,
                       COUNT(*) AS count,
                       SUM(amount) AS total_amount
                FROM payments
                GROUP BY payment_method, status
                ORDER BY payment_method, status;
            `;
            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get category statistics
    server.get('/api/stats/categories',
        (req, res) => {
            const sql = `
                SELECT c.name AS category,
                       COUNT(*) AS product_count,
                       SUM(p.stock_quantity) AS total_stock,
                       AVG(p.price) AS average_price
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                GROUP BY c.name;
            `;
            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // ==================== USER SPECIFIC APIs ====================

    // Get all farmers
    server.get('/api/farmers',
        (req, res) => {
            const sql = `SELECT * FROM users WHERE role = 'farmer' AND is_active = true;`;
            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get all customers
    server.get('/api/customers',
        (req, res) => {
            const sql = `SELECT * FROM users WHERE role = 'customer' AND is_active = true;`;
            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get all admins
    server.get('/api/admins',
        (req, res) => {
            const sql = `SELECT * FROM users WHERE role = 'admin' AND is_active = true;`;
            conn.query(sql,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // ==================== FARM DATA APIs ====================

    // Farm endpoints are not available with the current schema
    server.get('/api/farms',
        (req, res) => {
            res.send(message('error', 501, 'Farm data not available: farm table is not part of the current schema.'));
            res.end();
        }
    );

    server.get('/api/farms/:accreditNo',
        (req, res) => {
            res.send(message('error', 501, 'Farm data not available: farm table is not part of the current schema.'));
            res.end();
        }
    );

    server.get('/api/farms/area/:area',
        (req, res) => {
            res.send(message('error', 501, 'Farm data not available: farm table is not part of the current schema.'));
            res.end();
        }
    );

    // ==================== RECENT & LATEST APIs ====================

    // Get recent orders
    server.get('/api/orders/recent',
        (req, res) => {
            const limit = parseInt(req.query.limit, 10) || 10;
            const sql = `
                SELECT o.*, u.full_name AS customer_name, u.phone AS customer_phone
                FROM orders o
                JOIN users u ON o.customer_id = u.user_id
                ORDER BY o.order_date DESC
                LIMIT $1;
            `;
            conn.query(sql, [limit],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get recent reviews
    server.get('/api/reviews/recent',
        (req, res) => {
            const limit = parseInt(req.query.limit, 10) || 10;
            const sql = `
                SELECT r.*, u.full_name AS customer_name, p.name AS product_name
                FROM reviews r
                JOIN users u ON r.customer_id = u.user_id
                JOIN products p ON r.product_id = p.product_id
                ORDER BY r.review_date DESC
                LIMIT $1;
            `;
            conn.query(sql, [limit],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get new products
    server.get('/api/products/new',
        (req, res) => {
            const limit = parseInt(req.query.limit, 10) || 10;
            const sql = `
                SELECT * FROM products 
                WHERE is_available = true
                ORDER BY created_at DESC
                LIMIT $1;
            `;
            conn.query(sql, [limit],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get low stock products (alert)
    server.get('/api/products/low-stock',
        (req, res) => {
            const threshold = parseInt(req.query.threshold, 10) || 10;
            const sql = `
                SELECT p.*
                FROM products p
                WHERE p.stock_quantity <= $1 AND p.is_available = true
                ORDER BY p.stock_quantity ASC;
            `;
            conn.query(sql, [threshold],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // ==================== PAYMENT APIs ====================

    // Get payment by ID
    server.get('/api/payments/:id',
        (req, res) => {
            const paymentId = parseInt(req.params.id, 10);
            if (isNaN(paymentId)) {
                res.send(message('error', 400, 'Invalid payment ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT p.*, o.order_date, o.total_amount AS order_total, u.full_name AS customer_name
                FROM payments p
                JOIN orders o ON p.order_id = o.order_id
                JOIN users u ON o.customer_id = u.user_id
                WHERE p.payment_id = $1;
            `;
            conn.query(sql, [paymentId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    if (result.rows.length === 0) {
                        res.send(message('error', 404, 'Payment not found'));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows[0]));
                    res.end();
                });
        }
    );

    // Get payments by status
    server.get('/api/payments/status/:status',
        (req, res) => {
            const status = req.params.status;
            const validStatuses = ['pending', 'completed', 'failed'];
            
            if (!validStatuses.includes(status)) {
                res.send(message('error', 400, 'Invalid status. Must be: pending, completed, or failed'));
                res.end();
                return;
            }

            const sql = `
                SELECT p.*, o.order_date, u.full_name AS customer_name
                FROM payments p
                JOIN orders o ON p.order_id = o.order_id
                JOIN users u ON o.customer_id = u.user_id
                WHERE p.status = $1
                ORDER BY p.payment_date DESC;
            `;
            conn.query(sql, [status],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get delivery by ID
    server.get('/api/delivery/:id',
        (req, res) => {
            const deliveryId = parseInt(req.params.id, 10);
            if (isNaN(deliveryId)) {
                res.send(message('error', 400, 'Invalid delivery ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT d.*, o.order_date, o.total_amount, u.full_name AS customer_name
                FROM deliveries d
                JOIN orders o ON d.order_id = o.order_id
                JOIN users u ON o.customer_id = u.user_id
                WHERE d.delivery_id = $1;
            `;
            conn.query(sql, [deliveryId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    if (result.rows.length === 0) {
                        res.send(message('error', 404, 'Delivery not found'));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows[0]));
                    res.end();
                });
        }
    );

    // Track delivery by tracking number
    server.get('/api/delivery/track/:trackingNumber',
        (req, res) => {
            const trackingNumber = req.params.trackingNumber;
            const sql = `
                SELECT d.*, o.order_date, o.total_amount, o.status AS order_status,
                       u.full_name AS customer_name, u.phone AS customer_phone
                FROM deliveries d
                JOIN orders o ON d.order_id = o.order_id
                JOIN users u ON o.customer_id = u.user_id
                WHERE d.tracking_number = $1;
            `;
            conn.query(sql, [trackingNumber],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    if (result.rows.length === 0) {
                        res.send(message('error', 404, 'Tracking number not found'));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows[0]));
                    res.end();
                });
        }
    );

    // Get review by ID
    server.get('/api/reviews/:id',
        (req, res) => {
            const reviewId = parseInt(req.params.id, 10);
            if (isNaN(reviewId)) {
                res.send(message('error', 400, 'Invalid review ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT r.*, u.full_name AS customer_name, p.name AS product_name, c.name AS category
                FROM reviews r
                JOIN users u ON r.customer_id = u.user_id
                JOIN products p ON r.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id
                WHERE r.review_id = $1;
            `;
            conn.query(sql, [reviewId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    if (result.rows.length === 0) {
                        res.send(message('error', 404, 'Review not found'));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows[0]));
                    res.end();
                });
        }
    );

    // Get reviews by rating
    server.get('/api/reviews/rating/:rating',
        (req, res) => {
            const rating = parseInt(req.params.rating, 10);
            if (isNaN(rating) || rating < 1 || rating > 5) {
                res.send(message('error', 400, 'Invalid rating. Must be between 1 and 5'));
                res.end();
                return;
            }

            const sql = `
                SELECT r.*, u.full_name AS customer_name, p.name AS product_name
                FROM reviews r
                JOIN users u ON r.customer_id = u.user_id
                JOIN products p ON r.product_id = p.product_id
                WHERE r.rating = $1
                ORDER BY r.review_date DESC;
            `;
            conn.query(sql, [rating],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get customer reviews
    server.get('/api/customers/:id/reviews',
        (req, res) => {
            const customerId = parseInt(req.params.id, 10);
            if (isNaN(customerId)) {
                res.send(message('error', 400, 'Invalid customer ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT r.*, p.name AS product_name, c.name AS category
                FROM reviews r
                JOIN products p ON r.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id
                WHERE r.customer_id = $1
                ORDER BY r.review_date DESC;
            `;
            conn.query(sql, [customerId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );
}

export { setupGetRoutes };