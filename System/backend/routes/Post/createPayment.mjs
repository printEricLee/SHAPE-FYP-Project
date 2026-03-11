function createPayment(server, conn, message) {
    server.post('/api/payments', (req, res) => {
        const { order_id, payment_method, amount, transaction_id, status, notes } = req.body || {};
        
        if (!order_id || !payment_method || !amount) {
            res.send(message('error', 400, 'Missing required fields: order_id, payment_method, amount'));
            res.end();
            return;
        }
        
        const sql = `INSERT INTO payments (order_id, payment_method, amount, transaction_id, status, notes)
                     VALUES ($1, $2, $3, $4, COALESCE($5, 'pending'), $6)
                     RETURNING *;`;
        conn.query(sql, [order_id, payment_method, amount, transaction_id, status, notes], (err, result) => {
            if (err) {
                res.send(message('error', 400, 'Database insert error: ' + err.message));
                res.end();
                return;
            }
            res.send(message('success', 201, null, result.rows[0]));
            res.end();
        });
    });
}

export { createPayment };
