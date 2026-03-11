function getStats(server, conn, message) {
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
                SELECT p.product_id, p.name_en AS name, c.name AS category, p.price, p.unit_en AS unit,
                       COUNT(oi.order_item_id) AS order_count,
                       SUM(oi.quantity) AS total_quantity_sold,
                       SUM(oi.unit_price * oi.quantity) AS total_revenue
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                JOIN order_items oi ON p.product_id = oi.product_id
                GROUP BY p.product_id, p.name_en, c.name, p.price, p.unit_en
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
                SELECT p.product_id, p.name_en AS name, c.name AS category,
                       COUNT(r.review_id) AS review_count,
                       ROUND(AVG(r.rating), 2) AS average_rating
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                LEFT JOIN reviews r ON p.product_id = r.product_id
                GROUP BY p.product_id, p.name_en, c.name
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
}

export { getStats };
