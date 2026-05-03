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

            conn.query(sql, values,
                (err, result) => {
                    if (err) {
                        res.send(message('error', 500, 'Database query error: ' + err.message));
                        res.end();
                        return;
                    } else if (result.rows.length === 0) {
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
}

export { getUsers };
