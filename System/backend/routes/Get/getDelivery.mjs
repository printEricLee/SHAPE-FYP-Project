function getDelivery(server, conn, message) {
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
}

export { getDelivery };
