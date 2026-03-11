function getUsers(server, conn, message) {

    server.get('/api/users',
        (req, res) => {
            let sql = `SELECT * FROM users`;
            const { id, role, email } = req.query;
            const conditions = [];
            const values = [];

            if (id) {
                values.push(id);
                conditions.push(`user_id = $${values.length}`);
            }

            if (role) {
                values.push(role);
                conditions.push(`role = $${values.length}`);
            }

            if (email) {
                values.push(email);
                conditions.push(`email = $${values.length}`);
            }

            if (conditions.length > 0) {
                sql += ' WHERE ' + conditions.join(' AND ');
            } 

            console.log('Executing user query:', sql);

            conn.query(sql, values,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }else if (result.rows.length === 0) {
                        res.send(message('error', 404, 'No users found'));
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

    server.get('/api/users/:id',
        (req, res) => {
            const userId = parseInt(req.params.id, 10);

            if (isNaN(userId)) {
                res.send(message('error', 400, 'Invalid user ID'));
                res.end();
                return;
            }

            const sql = `SELECT * FROM users WHERE user_id = $1`;

            conn.query(sql, [userId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else if (result.rows.length === 0) {
                        res.send(message('error', 404, 'User not found'));
                        res.end();
                        return;
                    } else {
                        res.send(message('success', 200, null, result.rows[0]));
                        res.end();
                        return;
                    }
                });
        }
    );

    server.get('/api/users/:id/reviews',
        (req, res) => {
            const userId = parseInt(req.params.id, 10);

            if (isNaN(userId)) {
                res.send(message('error', 400, 'Invalid user ID'));
                res.end();
                return;
            }

            const sql = `
                SELECT r.*, p.name_en AS product_name, c.name AS category
                FROM reviews r
                JOIN products p ON r.product_id = p.product_id
                JOIN categories c ON p.category_id = c.category_id
                WHERE r.customer_id = $1
                ORDER BY r.review_date DESC;
            `;
            // Note: Updated name to name_en based on current schema

            console.log('Executing user reviews query:', sql);

            conn.query(sql, [userId],
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    }
                    res.send(message('success', 200, null, result.rows));
                    res.end();
                    return;
                });
        });

    // Get all farmers
    server.get('/api/farmers',
        (req, res) => {
            const sql = `SELECT * FROM users WHERE role = 'farmer' AND is_active = true;`;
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

    // Get all customers
    server.get('/api/customers',
        (req, res) => {
            const sql = `SELECT * FROM users WHERE role = 'customer' AND is_active = true;`;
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

    // Get all admins
    server.get('/api/admins',
        (req, res) => {
            const sql = `SELECT * FROM users WHERE role = 'admin' AND is_active = true;`;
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

export { getUsers };
