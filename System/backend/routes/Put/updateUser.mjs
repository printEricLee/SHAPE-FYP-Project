function updateUser(server, conn, message) {
    server.put('/api/users/:id', (req, res) => {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id)) {
            res.send(message('error', 400, 'Invalid user ID'));
            res.end();
            return;
        }

        const { full_name, email, icon, phone, role, password_hash, address_id, is_active } = req.body || {};
        const sql = `UPDATE users SET
                     full_name = COALESCE($1, full_name),
                     email = COALESCE($2, email),
                     icon = COALESCE($3, icon),
                     phone = COALESCE($4, phone),
                     role = COALESCE($5, role),
                     password_hash = COALESCE($6, password_hash),
                     address_id = COALESCE($7, address_id),
                     is_active = COALESCE($8, is_active),
                     updated_at = CURRENT_TIMESTAMP
                     WHERE user_id = $9
                     RETURNING *;`;
        conn.query(sql, [full_name, email, icon, phone, role, password_hash, address_id, is_active, id], (err, result) => {
            if (err) {
                res.send(message('error', 400, 'Database update error: ' + err.message));
                res.end();
                return;
            }
            if (result.rows.length === 0) {
                res.send(message('error', 404, 'User not found'));
                res.end();
                return;
            }
            res.send(message('success', 200, null, result.rows[0]));
            res.end();
        });
    });
}

export { updateUser };