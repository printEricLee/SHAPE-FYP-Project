function createOrder(server, conn, message) {
    server.post('/api/orders', (req, res) => {

        const { customer_id, shipping_address_id, order_date, status, total_amount, notes } = req.body || {};

        const customerId = Number(customer_id);
        const addressId = Number(shipping_address_id);
        const totalAmount = Number(total_amount);

        if (!Number.isInteger(customerId) || customerId <= 0) {
            res.status(400).send(message('error', 400, 'A valid customer_id is required.'));
            return;
        }
        if (!Number.isInteger(addressId) || addressId <= 0) {
            res.status(400).send(message('error', 400, 'A valid shipping_address_id is required.'));
            return;
        }
        if (!Number.isFinite(totalAmount) || totalAmount < 0) {
            res.status(400).send(message('error', 400, 'total_amount must be a non-negative number.'));
            return;
        }

        const sql = `INSERT INTO orders (customer_id, shipping_address_id, order_date, status, total_amount, notes)
                     VALUES ($1, $2, $3, COALESCE($4, 'pending'), $5, $6)
                     RETURNING *;`;

        conn.query(sql, [customerId, addressId, order_date, status, totalAmount, notes], (err, result) => {
            if (err) {
                res.status(500).send(message('error', 500, 'Database insert error: ' + err.message));
                return;
            }
            res.status(201).send(message('success', 201, null, result.rows[0]));
        });
    });
}

export { createOrder };
