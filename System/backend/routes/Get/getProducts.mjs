function getProducts(server, conn, message) {
    // Get all products
    server.get('/api/products',
        (req, res) => {
            const sql = `SELECT * FROM products;`;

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

    // Products with category and uploader info
    server.get('/api/products/details',
        (req, res) => {
            const sql = `
                SELECT p.*, c.name AS category,
                       u.user_id AS uploader_id, u.full_name AS uploader_name, u.email AS uploader_email
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                LEFT JOIN users u ON p.created_by = u.user_id;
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

    // Get single product by ID
    server.get('/api/products/:user_id',
        (req, res) => {
            const userId = req.params.user_id;
            if (!userId) {
                res.send(message('error', 400, 'Invalid user ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT p.*, c.name AS category,
                       u.user_id AS uploader_id, u.full_name AS uploader_name, u.email AS uploader_email
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                LEFT JOIN users u ON p.created_by = u.user_id
                WHERE u.user_id = $1;
            `;
            
            conn.query(sql, [userId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    if (result.rows.length === 0) {
                        res.send(message('error', 404, 'No products found for this user'));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                });
        }
    );

    // Get products by category
    server.get('/api/products/category/:category',
        (req, res) => {
            const category = req.params.category;
            const validCategories = ['leafy', 'root', 'fruit'];
            
            if (!validCategories.includes(category)) {
                res.send(message('error', 400, 'Invalid category. Must be: leafy, root, or fruit'));
                res.end();
                return;
            }

            const sql = `
                SELECT p.*, c.name AS category
                FROM products p
                JOIN categories c ON p.category_id = c.category_id
                WHERE c.name = $1 AND p.is_available = true;
            `;
            conn.query(sql, [category],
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

    // Search products by name
    server.get('/api/products/search/:keyword',
        (req, res) => {
            const keyword = req.params.keyword;
            const sql = `
                SELECT * FROM products 
                WHERE (LOWER(name_en) LIKE LOWER($1) OR LOWER(description_en) LIKE LOWER($1))
                AND is_available = true;
            `;
            // Note: Updated name to name_en and description to description_en based on current schema
            conn.query(sql, [`%${keyword}%`],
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

    // Get organic certified products
    server.get('/api/products/organic',
        (req, res) => {
            const sql = `SELECT * FROM products WHERE organic_certified = true AND is_available = true;`;
            conn.query(sql,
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

    // Get available products (in stock)
    server.get('/api/products/available',
        (req, res) => {
            const sql = `SELECT * FROM products WHERE is_available = true AND stock_quantity > 0;`;
            conn.query(sql,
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

export { getProducts };
