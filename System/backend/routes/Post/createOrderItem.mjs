function createOrderItem(server, conn, message) {
    server.patch('/api/order_items/checkout',
        async (req, res) => {
            const { order_id, quantity, product_id, unit_price } = req.body || {};

            const orderId = Number(order_id);
            const productId = Number(product_id);
            const qty = Number(quantity);
            const price = Number(unit_price);

            if (!Number.isInteger(orderId) || orderId <= 0 ||
                !Number.isInteger(productId) || productId <= 0 ||
                !Number.isFinite(qty) || qty <= 0 ||
                !Number.isFinite(price) || price < 0) {
                res.status(400).send(message('error', 400, 'Missing or invalid required fields: order_id, product_id, quantity, unit_price'));
                return;
            }

            const updateStockSql = `
                UPDATE products
                SET stock_quantity = stock_quantity - $1,
                    updated_at = CURRENT_TIMESTAMP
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

                const stockResult = await client.query(updateStockSql, [qty, productId]);
                if (stockResult.rowCount === 0) {
                    await client.query('ROLLBACK');
                    res.status(409).send(message('error', 409, 'Insufficient stock or invalid product ID'));
                    return;
                }

                const itemResult = await client.query(insertOrderItemSql, [orderId, productId, qty, price]);

                await client.query('COMMIT');
                res.send(message('success', 200, null, itemResult.rows[0]));
            } catch (err) {
                await client.query('ROLLBACK');
                res.status(500).send(message('error', 500, 'Database checkout error: ' + err.message));
            } finally {
                client.release();
            }
        });
}

export { createOrderItem };

