function getReviews(server, conn, message) {
    // Get all reviews
    server.get('/api/reviews',
        (req, res) => {
            const sql = `SELECT * FROM reviews;`;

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

    // Reviews with customer and product info
    server.get('/api/reviews/details',
        (req, res) => {
            const sql = `
                SELECT r.*, 
                       u.full_name AS customer_name, u.email AS customer_email,
                       p.name_en AS product_name, p.name_tc AS product_name_tc, p.name_sc AS product_name_sc,
                       c.name AS category, c.name AS category_name
                FROM reviews r
                JOIN users u ON r.customer_id = u.user_id
                JOIN products p ON r.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id;
            `;
            // Note: Updated name to name_en based on current schema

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

    // Get recent reviews with customer and product info
    server.get('/api/reviews/recent',
        (req, res) => {
            const limit = parseInt(req.query.limit, 10) || 10;
            const sql = `
                SELECT r.*, 
                       u.full_name AS customer_name,
                       p.name_en AS product_name, p.name_tc AS product_name_tc, p.name_sc AS product_name_sc,
                       c.name AS category, c.name AS category_name
                FROM reviews r
                JOIN users u ON r.customer_id = u.user_id
                JOIN products p ON r.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id
                ORDER BY r.review_date DESC
                LIMIT $1;
            `;
            conn.query(sql, [limit],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get reviews for a specific product
    server.get('/api/products/:id/reviews',
        (req, res) => {
            const productId = parseInt(req.params.id, 10);
            if (isNaN(productId)) {
                res.send(message('error', 400, 'Invalid product ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT r.*, u.full_name AS customer_name
                FROM reviews r
                JOIN users u ON r.customer_id = u.user_id
                WHERE r.product_id = $1
                ORDER BY r.review_date DESC;
            `;
            conn.query(sql, [productId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );
}

export { getReviews };
