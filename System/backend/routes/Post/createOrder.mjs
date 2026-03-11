function createOrder(server, conn, message) {
    server.post('/api/orders', (req, res) => {
        const { customer_id, shipping_address_id, status, total_amount, notes } = req.body || {};
        
        if (!customer_id || !shipping_address_id || !total_amount) {
            res.send(message('error', 400, 'Missing required fields: customer_id, shipping_address_id, total_amount'));
            res.end();
            return;
        }
        
        const sql = `INSERT INTO orders (customer_id, shipping_address_id, status, total_amount, notes)
                     VALUES ($1, $2, COALESCE($3, 'pending'), $4, $5)
                     RETURNING *;`;
        conn.query(sql, [customer_id, shipping_address_id, status, total_amount, notes], (err, result) => {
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
