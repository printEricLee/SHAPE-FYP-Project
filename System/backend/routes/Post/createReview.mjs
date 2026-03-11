function createReview(server, conn, message) {
    server.post('/api/reviews', (req, res) => {
        const { customer_id, product_id, rating, comment } = req.body || {};
        
        if (!customer_id || !product_id || !rating) {
            res.send(message('error', 400, 'Missing required fields: customer_id, product_id, rating'));
            res.end();
            return;
        }
        
        if (rating < 1 || rating > 5) {
            res.send(message('error', 400, 'Rating must be between 1 and 5'));
            res.end();
            return;
        }
        
        const sql = `INSERT INTO reviews (customer_id, product_id, rating, comment)
                     VALUES ($1, $2, $3, $4)
                     RETURNING *;`;
        conn.query(sql, [customer_id, product_id, rating, comment], (err, result) => {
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

export { createReview };
