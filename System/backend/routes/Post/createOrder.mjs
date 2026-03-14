function createOrder(server, conn, message) {
    server.post('/api/orders', (req, res) => {

        const { customer_id, shipping_address_id, order_date, status, total_amount, notes } = req.body || {};
        
        const sql = `INSERT INTO orders (customer_id, shipping_address_id, order_date, status, total_amount, notes)
                     VALUES ($1, $2, $3, COALESCE($4, 'pending'), $5, $6)
                     RETURNING *;`;

        conn.query(sql, [customer_id, shipping_address_id, order_date, status, total_amount, notes], (err, result) => {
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

export { createOrder };
