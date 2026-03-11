function createUser(server, conn, message) {
    server.post('/api/users', (req, res) => {
        const { full_name, email, icon, phone, role, password_hash, address_id } = req.body || {};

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
        }


        const sql = `INSERT INTO users (full_name, email, icon, phone, role, password_hash, address_id)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)
                     RETURNING user_id;`;

        conn.query(sql, [full_name, email, icon, phone, role, password_hash, address_id],
            (err, result) => {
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

export { createUser };