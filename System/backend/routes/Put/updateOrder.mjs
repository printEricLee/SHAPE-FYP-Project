function updateOrder(server, conn, message) {
    server.put('/api/orders/:id', (req, res) => {
        const id = parseInt(req.params.id, 10);
        
        if (isNaN(id)) {
            res.send(message('error', 400, 'Invalid order ID'));
            res.end();
            return;
        }
        
        const { customer_id, shipping_address_id, status, total_amount, notes } = req.body || {};
        const sql = `UPDATE orders SET
                    customer_id = COALESCE($1, customer_id),
                    shipping_address_id = COALESCE($2, shipping_address_id),
                    status = COALESCE($3, status),
                    total_amount = COALESCE($4, total_amount),
                    notes = COALESCE($5, notes),
                    updated_at = CURRENT_TIMESTAMP
                 WHERE order_id = $6
                 RETURNING *;`;
        conn.query(sql, [customer_id, shipping_address_id, status, total_amount, notes, id], (err, result) => {
            if (err) {
                res.send(message('error', 400, 'Database update error: ' + err.message));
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
    });
}

export { updateOrder };
