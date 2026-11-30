function createReview(server, conn, message) {
    server.post('/api/reviews', (req, res) => {
        const { customer_id, product_id, rating, comment } = req.body || {};

        const customerId = Number(customer_id);
        const productId = Number(product_id);
        const ratingValue = Number(rating);

        if (!Number.isInteger(customerId) || customerId <= 0 ||
            !Number.isInteger(productId) || productId <= 0 ||
            !Number.isInteger(ratingValue)) {
            res.status(400).send(message('error', 400, 'Missing or invalid required fields: customer_id, product_id, rating'));
            return;
        }

        if (ratingValue < 1 || ratingValue > 5) {
            res.status(400).send(message('error', 400, 'Rating must be between 1 and 5'));
            return;
        }

        const sql = `INSERT INTO reviews (customer_id, product_id, rating, comment)
                     VALUES ($1, $2, $3, $4)
                     RETURNING *;`;
        conn.query(sql, [customerId, productId, ratingValue, comment ?? null], (err, result) => {
            if (err) {
                res.status(500).send(message('error', 500, 'Database insert error: ' + err.message));
                return;
            }
            res.status(201).send(message('success', 201, null, result.rows[0]));
        });
    });
}

export { createReview };
