function createUser(server, conn, message) {
    server.post('/api/users', (req, res) => {
        const { full_name, email, password_hash, phone, role, address_id } = req.body || {};

        if (!full_name || typeof full_name !== 'string' || !full_name.trim()) {
            res.status(400).send(message('error', 400, 'Missing required fields: full_name'));
            return;
        }
        if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) {
            res.status(400).send(message('error', 400, 'A valid email is required.'));
            return;
        }
        if (!phone) {
            res.status(400).send(message('error', 400, 'Missing required fields: phone'));
            return;
        }
        if (!password_hash) {
            res.status(400).send(message('error', 400, 'Missing required fields: password_hash'));
            return;
        }
        if (!role) {
            res.status(400).send(message('error', 400, 'Missing required fields: role'));
            return;
        }
        if (!['customer', 'farmer', 'admin'].includes(role)) {
            res.status(400).send(message('error', 400, 'Invalid role value: must be "customer", "farmer" or "admin"'));
            return;
        }

        const sql = `INSERT INTO users (full_name, email, password_hash, phone, role, address_id)
                     VALUES ($1, $2, $3, $4, $5, $6)
                     RETURNING * ;`;

        conn.query(sql, [full_name.trim(), email.trim().toLowerCase(), password_hash, phone, role, address_id ?? null],
            (err, result) => {
                if (err) {
                    res.status(400).send(message('error', 400, 'Database insert error: ' + err.message));
                    return;
                }
                if (result.rows.length === 0) {
                    res.status(400).send(message('error', 400, 'The user could not be created.'));
                    return;
                }
                res.status(201).send(message('success', 201, null, result.rows[0]));
            });
    });
}

export { createUser };