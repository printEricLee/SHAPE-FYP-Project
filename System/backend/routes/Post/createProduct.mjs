function createProduct(server, conn, message) {
    server.post('/api/products', (req, res) => {
        const { category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit_en, unit_tc, unit_sc, image_url, organic_certified } = req.body || {};

        if (!category_id || !name_en || !price || !unit_en) {
            res.send(message('error', 400, 'Missing required fields: category_id, name_en, price, unit_en'));
            res.end();
            return;
        }

        const sql = `INSERT INTO products (category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit_en, unit_tc, unit_sc, image_url, organic_certified)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, 0), $11, $12, $13, $14, COALESCE($15, false))
                     RETURNING *;`;
        conn.query(sql, [category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit_en, unit_tc, unit_sc, image_url, organic_certified], (err, result) => {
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

export { createProduct };