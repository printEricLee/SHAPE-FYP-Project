function createProduct(server, conn, message) {
    server.post('/api/products', (req, res) => {

        const { name_en, name_tc, name_sc, description_en,
            description_tc, description_sc, price, category_id, stock_quantity, unit,
            image_url, organic_certified, is_available = true, created_by } = req.body || {};

        if (!name_en || !price) {
            res.send(message('error', 400, 'Missing required fields: name_en, price'));
            res.end();
            return;
        }

        const syncSequenceSql = `
            SELECT setval(
                pg_get_serial_sequence('products', 'product_id'),
                COALESCE((SELECT MAX(product_id) FROM products), 0)
            );
        `;

        const sql = `INSERT INTO products ( category_id, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, unit, stock_quantity,
                                            organic_certified, is_available, image_url, created_by )
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, 0), COALESCE($11, false), COALESCE($12, true), $13, $14)
                     RETURNING * ;`;
        const createdByNumber = Number(created_by);
        const requestedCreatedBy = Number.isInteger(createdByNumber) && createdByNumber > 0 ? createdByNumber : null;

        conn.query(syncSequenceSql, (syncErr) => {
            if (syncErr) {
                res.send(message('error', 500, 'Database sequence sync error: ' + (syncErr && syncErr.message ? syncErr.message : syncErr)));
                res.end();
                return;
            }
            const runInsert = (safeCreatedBy) => {
                conn.query(sql, [category_id, name_en, name_tc, name_sc, description_en, description_tc,
                    description_sc, price, unit, stock_quantity, organic_certified, is_available, image_url,
                    safeCreatedBy], (err, result) => {

                        if (err) {
                            res.send(message('error', 500, 'Database insert error: ' + (err && err.message ? err.message : err)));
                            res.end();
                            return;
                        }

                        res.send(message('success', 201, null, result.rows[0]));
                        res.end();
                    });
            };

            if (requestedCreatedBy === null) {
                runInsert(null);
                return;
            }

            conn.query('SELECT user_id FROM users WHERE user_id = $1 LIMIT 1;', [requestedCreatedBy], (userErr, userResult) => {
                if (userErr) {
                    res.send(message('error', 500, 'Database user check error: ' + (userErr && userErr.message ? userErr.message : userErr)));
                    res.end();
                    return;
                }
                const safeCreatedBy = userResult.rows.length > 0 ? requestedCreatedBy : null;
                runInsert(safeCreatedBy);
            });
        });
    });
}

export { createProduct };
