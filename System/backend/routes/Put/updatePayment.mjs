function updatePayment(server, conn, message) {
    server.put('/api/payments/:id', (req, res) => {
        const id = parseInt(req.params.id, 10);
        
        if (isNaN(id)) {
            res.send(message('error', 400, 'Invalid payment ID'));
            res.end();
            return;
        }
        
        const { order_id, payment_method, amount, transaction_id, status, notes } = req.body || {};
        const sql = `UPDATE payments SET
                        order_id = COALESCE($1, order_id),
                        payment_method = COALESCE($2, payment_method),
                        amount = COALESCE($3, amount),
                        transaction_id = COALESCE($4, transaction_id),
                        status = COALESCE($5, status),
                        notes = COALESCE($6, notes)
                     WHERE payment_id = $7
                     RETURNING *;`;
        conn.query(sql, [order_id, payment_method, amount, transaction_id, status, notes, id], (err, result) => {
            if (err) {
                res.send(message('error', 400, 'Database update error: ' + err.message));
                res.end();
                return;
            }
            if (result.rows.length === 0) {
                res.send(message('error', 404, 'Payment not found'));
                res.end();
                return;
            }
            res.send(message('success', 200, null, result.rows[0]));
            res.end();
        });
    });
}

export { updatePayment };
