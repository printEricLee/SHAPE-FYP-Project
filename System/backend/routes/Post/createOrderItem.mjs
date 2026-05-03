function createOrderItem(server, conn, message) {
    server.patch('/api/order_items/checkout',
        async (req, res) => {
            const { order_id, quantity, product_id, unit_price } = req.body || {};

            if (!order_id || !product_id || !quantity || !unit_price) {
                res.send(message('error', 400, 'Missing required fields: order_id, product_id, quantity, unit_price'));
                res.end();
                return;
            }

            const updateStockSql = `
                UPDATE products
                SET stock_quantity = stock_quantity - $1
                WHERE product_id = $2 AND stock_quantity >= $1;
            `;

            const insertOrderItemSql = `
                INSERT INTO order_items (order_id, product_id, quantity, unit_price)
                VALUES ($1, $2, $3, $4)
                RETURNING *;
            `;

            const client = await conn.connect();
            try {
                await client.query('BEGIN');

                const stockResult = await client.query(updateStockSql, [quantity, product_id]);
                if (stockResult.rowCount === 0) {
                    await client.query('ROLLBACK');
                    res.send(message('error', 409, 'Insufficient stock or invalid product ID'));
                    res.end();
                    return;
                }

                const itemResult = await client.query(insertOrderItemSql, [order_id, product_id, quantity, unit_price]);

                await client.query('COMMIT');
                res.send(message('success', 200, null, itemResult.rows[0]));
                res.end();
            } catch (err) {
                await client.query('ROLLBACK');
                res.send(message('error', 500, 'Database checkout error: ' + err.message));
                res.end();
            } finally {
                client.release();
            }
        });
}

export { createOrderItem };

