function createOrderItem(server, conn, message) {
    server.post('/api/order_items', (req, res) => {
        const { order_id, product_id, quantity, unit_price } = req.body || {};
        
        if (!order_id || !product_id || !quantity || !unit_price) {
            res.send(message('error', 400, 'Missing required fields: order_id, product_id, quantity, unit_price'));
            res.end();
            return;
        }
        
        const sql = `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
                     VALUES ($1, $2, $3, $4)
                     RETURNING *;`;
        conn.query(sql, [order_id, product_id, quantity, unit_price], (err, result) => {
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

export { createOrderItem };
