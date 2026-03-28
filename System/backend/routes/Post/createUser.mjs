function createUser(server, conn, message) {
    server.post('/api/users', async (req, res) => {
        const { full_name, email, password_hash, phone, role, address_id } = req.body;

        if (!full_name) {
            res.send(message('error', 400, 'Missing required fields: full_name'));
            res.end();
            return;
        } else if (!email) {
            res.send(message('error', 400, 'Missing required fields: email'));
            res.end();
            return;
        } else if (!phone) {
            res.send(message('error', 400, 'Missing required fields: phone'));
            res.end();
            return;
        } else if (!password_hash) {
            res.send(message('error', 400, 'Missing required fields: password_hash'));
            res.end();
            return;
        } else if (!role) {
            res.send(message('error', 400, 'Missing required fields: role'));
            res.end();
            return;
        } else if (role !== 'customer' && role !== 'admin') {
            res.send(message('error', 400, 'Invalid role value: must be "customer" or "admin"'));
            res.end();
            return;
        }

        const sql = `INSERT INTO users (full_name, email, password_hash, phone, role, address_id)
                     VALUES ($1, $2, $3, $4, $5, $6)
                     RETURNING * ;`;

        conn.query(sql, [full_name, email, password_hash, phone, role, address_id],
            (err, result) => {
                if (err) {
                    res.send(message('error', 400, 'Database insert error: ' + err.message));
                    res.end();
                    return;
                }
                if (result.rows.length === 0) {
                    res.send(message('error', 400, 'The user could not be created.'));
                    res.end();
                    return;
                }
                res.send(message('success', 201, null, result.rows[0]));
                res.end();
            });
    });
}

export { createUser };