function updateProduct(server, conn, message) {
    server.put('/api/products/:id', (req, res) => {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id)) {
            res.send(message('error', 400, 'Invalid product ID'));
            res.end();
            return;
        }

        const { category_id, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit, image_url, organic_certified, is_available, created_by } = req.body || {};

        if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
            res.status(400).send(message('error', 400, 'price must be a non-negative number.'));
            return;
        }
        if (stock_quantity !== undefined && (!Number.isFinite(Number(stock_quantity)) || Number(stock_quantity) < 0)) {
            res.status(400).send(message('error', 400, 'stock_quantity must be a non-negative number.'));
            return;
        }
        if (unit !== undefined && !['kg', 'bunch', 'piece'].includes(unit)) {
            res.status(400).send(message('error', 400, 'unit must be one of: kg, bunch, piece.'));
            return;
        }
        if (category_id !== undefined && (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0)) {
            res.status(400).send(message('error', 400, 'category_id must be a positive integer.'));
            return;
        }

        const sql = `UPDATE products SET
                     category_id = COALESCE($1, category_id),
                     name_en = COALESCE($2, name_en),
                     name_tc = COALESCE($3, name_tc),
                     name_sc = COALESCE($4, name_sc),
                     description_en = COALESCE($5, description_en),
                     description_tc = COALESCE($6, description_tc),
                     description_sc = COALESCE($7, description_sc),
                     price = COALESCE($8, price),
                     stock_quantity = COALESCE($9, stock_quantity),
                     unit = COALESCE($10, unit),
                     image_url = COALESCE($11, image_url),
                     organic_certified = COALESCE($12, organic_certified),
                     is_available = COALESCE($13, is_available),
                     created_by = COALESCE((SELECT user_id FROM users WHERE user_id = $14), created_by),
                     updated_at = CURRENT_TIMESTAMP
                     WHERE product_id = $15
                     RETURNING *;`;
        conn.query(sql, [category_id, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit, image_url, organic_certified, is_available, created_by, id], (err, result) => {
            if (err) {
                res.status(400).send(message('error', 400, 'Database update error: ' + err.message));
                return;
            }
            if (result.rows.length === 0) {
                res.status(404).send(message('error', 404, 'Product not found'));
                return;
            }
            res.send(message('success', 200, null, result.rows[0]));
        });
    });
}

export { updateProduct };
