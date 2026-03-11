function getOrderItems(server, conn, message) {
    // Get all order_items
    server.get('/api/order_items',
        (req, res) => {
            const sql = `SELECT * FROM order_items;`;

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

    // Order items with order and product info
    server.get('/api/order_items/details',
        (req, res) => {
            const sql = `
                SELECT oi.*, 
                       o.order_date, o.status,
                       p.name AS product_name, c.name AS category, p.price AS product_price, p.unit
                FROM order_items oi
                JOIN orders o ON oi.order_id = o.order_id
                JOIN products p ON oi.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id;
            `;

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
}

export { getOrderItems };
