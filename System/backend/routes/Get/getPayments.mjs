function getPayments(server, conn, message) {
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
}

export { getPayments };
