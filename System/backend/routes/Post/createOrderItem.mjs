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

    server.patch('/api/order_items/checkout',
        async (req, res) => {

            const { quantity, product_id } = req.body;

            const sql = `UPDATE products SET stock_quantity = stock_quantity - $1 
                        WHERE product_id = $2 AND stock_quantity >= $1;`;

            try {
                conn.query(
                    sql, [quantity, product_id]
                );
                res.send(message('success', 200, 'Stock updated successfully'));
                res.end();

            } catch (err) {
                res.send(message('error', 500, 'Database update error: ' + err.message));
                res.end();
            }
        });
}

export { createOrderItem };

