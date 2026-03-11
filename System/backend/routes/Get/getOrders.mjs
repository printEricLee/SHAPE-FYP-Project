function getOrders(server, conn, message) {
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
                SELECT oi.*, p.name_en AS product_name, c.name AS category, p.unit_en AS unit, p.image_url
                FROM order_items oi
                JOIN products p ON oi.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id
                WHERE oi.order_id = $1;
            `;
            // Note: Updated name to name_en and unit to unit_en based on current schema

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
}

export { getOrders };
