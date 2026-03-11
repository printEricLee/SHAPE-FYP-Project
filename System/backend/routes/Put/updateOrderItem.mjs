function updateOrderItem(server, conn, message) {
    server.put('/api/order_items/:id', (req, res) => {
        const id = parseInt(req.params.id, 10);
        
        if (isNaN(id)) {
            res.send(message('error', 400, 'Invalid order item ID'));
            res.end();
            return;
        }
        
        const { order_id, product_id, quantity, unit_price } = req.body || {};
        const sql = `UPDATE order_items SET
                    order_id = COALESCE($1, order_id),
                    product_id = COALESCE($2, product_id),
                    quantity = COALESCE($3, quantity),
                    unit_price = COALESCE($4, unit_price)
                 WHERE order_item_id = $5
                 RETURNING *;`;
        conn.query(sql, [order_id, product_id, quantity, unit_price, id], (err, result) => {
            if (err) {
                res.send(message('error', 400, 'Database update error: ' + err.message));
                res.end();
                return;
            }
            if (result.rows.length === 0) {
                res.send(message('error', 404, 'Order item not found'));
                res.end();
                return;
            }
            res.send(message('success', 200, null, result.rows[0]));
            res.end();
        });
    });
}

export { updateOrderItem };
