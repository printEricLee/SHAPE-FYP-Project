function createProduct(server, conn, message) {
    server.post('/api/products', (req, res) => {

        const { name_en, name_tc, name_sc, description_en,
            description_tc, description_sc, price, category_id, stock_quantity, unit,
            image_url, organic_certified, is_available = true, created_by } = req.body || {};

        const trimmedName = typeof name_en === 'string' ? name_en.trim() : '';
        const priceValue = Number(price);
        const categoryId = Number(category_id);
        const stockValue = Number(stock_quantity ?? 0);
        const unitValue = unit || 'kg';
        const safeImageUrl = typeof image_url === 'string' && image_url.trim() ? image_url.trim() : null;

        if (!trimmedName || price === undefined || price === null || price === '') {
            res.status(400).send(message('error', 400, 'Missing required fields: name_en, price'));
            return;
        }
        if (!Number.isFinite(priceValue) || priceValue < 0) {
            res.status(400).send(message('error', 400, 'price must be a non-negative number.'));
            return;
        }
        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            res.status(400).send(message('error', 400, 'A valid category_id is required.'));
            return;
        }
        if (!Number.isFinite(stockValue) || stockValue < 0) {
            res.status(400).send(message('error', 400, 'stock_quantity must be a non-negative number.'));
            return;
        }
        if (!['kg', 'bunch', 'piece'].includes(unitValue)) {
            res.status(400).send(message('error', 400, 'unit must be one of: kg, bunch, piece.'));
            return;
        }

        const syncSequenceSql = `
            SELECT setval(
                pg_get_serial_sequence('products', 'product_id'),
                COALESCE((SELECT MAX(product_id) FROM products), 1),
                (SELECT MAX(product_id) FROM products) IS NOT NULL
            );
        `;

        const sql = `INSERT INTO products ( category_id, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, unit, stock_quantity,
                                            organic_certified, is_available, image_url, created_by )
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, COALESCE($11, false), COALESCE($12, true), $13, $14)
                     RETURNING * ;`;
        const createdByNumber = Number(created_by);
        const requestedCreatedBy = Number.isInteger(createdByNumber) && createdByNumber > 0 ? createdByNumber : null;

        conn.query(syncSequenceSql, (syncErr) => {
            if (syncErr) {
                res.status(500).send(message('error', 500, 'Database sequence sync error: ' + (syncErr && syncErr.message ? syncErr.message : syncErr)));
                return;
            }
            const runInsert = (safeCreatedBy) => {
                conn.query(sql, [categoryId, trimmedName, name_tc, name_sc, description_en, description_tc,
                    description_sc, priceValue, unitValue, stockValue, organic_certified, is_available, safeImageUrl,
                    safeCreatedBy], (err, result) => {

                        if (err) {
                            res.status(500).send(message('error', 500, 'Database insert error: ' + (err && err.message ? err.message : err)));
                            return;
                        }

                        res.status(201).send(message('success', 201, null, result.rows[0]));
                    });
            };

            if (requestedCreatedBy === null) {
                runInsert(null);
                return;
            }

            conn.query('SELECT user_id FROM users WHERE user_id = $1 LIMIT 1;', [requestedCreatedBy], (userErr, userResult) => {
                if (userErr) {
                    res.status(500).send(message('error', 500, 'Database user check error: ' + (userErr && userErr.message ? userErr.message : userErr)));
                    return;
                }
                const safeCreatedBy = userResult.rows.length > 0 ? requestedCreatedBy : null;
                runInsert(safeCreatedBy);
            });
        });
    });
}

export { createProduct };
