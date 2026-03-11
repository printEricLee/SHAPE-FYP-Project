function createDelivery(server, conn, message) {
    server.post('/api/delivery', (req, res) => {
        const { order_id, shipping_address_id, delivery_date, estimated_delivery_date, delivery_status, delivery_partner, tracking_number, delivery_address, contact_phone, notes } = req.body || {};
        
        if (!order_id || !shipping_address_id || !estimated_delivery_date) {
            res.send(message('error', 400, 'Missing required fields: order_id, shipping_address_id, estimated_delivery_date'));
            res.end();
            return;
        }
        
        const sql = `INSERT INTO deliveries (order_id, shipping_address_id, delivery_date, estimated_delivery_date, delivery_status, delivery_partner, tracking_number, delivery_address, contact_phone, notes)
                     VALUES ($1, $2, $3, $4, COALESCE($5, 'pending'), $6, $7, $8, $9, $10)
                     RETURNING *;`;
        conn.query(sql, [order_id, shipping_address_id, delivery_date, estimated_delivery_date, delivery_status, delivery_partner, tracking_number, delivery_address, contact_phone, notes], (err, result) => {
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

export { createDelivery };
