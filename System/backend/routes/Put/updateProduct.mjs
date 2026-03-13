function updateProduct(server, conn, message) {
    server.put('/api/products/:id', (req, res) => {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id)) {
            res.send(message('error', 400, 'Invalid product ID'));
            res.end();
            return;
        }

        const { category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit_en, unit_tc, unit_sc, image_url, organic_certified, is_available, created_by } = req.body || {};
        const sql = `UPDATE products SET
                     category_id = COALESCE($1, category_id),
                     sku = COALESCE($2, sku),
                     name_en = COALESCE($3, name_en),
                     name_tc = COALESCE($4, name_tc),
                     name_sc = COALESCE($5, name_sc),
                     description_en = COALESCE($6, description_en),
                     description_tc = COALESCE($7, description_tc),
                     description_sc = COALESCE($8, description_sc),
                     price = COALESCE($9, price),
                     stock_quantity = COALESCE($10, stock_quantity),
                     unit_en = COALESCE($11, unit_en),
                     unit_tc = COALESCE($12, unit_tc),
                     unit_sc = COALESCE($13, unit_sc),
                     image_url = COALESCE($14, image_url),
                     organic_certified = COALESCE($15, organic_certified),
                     is_available = COALESCE($16, is_available),
                     created_by = COALESCE((SELECT user_id FROM users WHERE user_id = $17), created_by),
                     updated_at = CURRENT_TIMESTAMP
                     WHERE product_id = $18
                     RETURNING *;`;
        conn.query(sql, [category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit_en, unit_tc, unit_sc, image_url, organic_certified, is_available, created_by, id], (err, result) => {
            if (err) {
                res.send(message('error', 400, 'Database update error: ' + err.message));
                res.end();
                return;
            }
            if (result.rows.length === 0) {
                res.send(message('error', 404, 'Product not found'));
                res.end();
                return;
            }
            res.send(message('success', 200, null, result.rows[0]));
            res.end();
        });
    });
}

export { updateProduct };
