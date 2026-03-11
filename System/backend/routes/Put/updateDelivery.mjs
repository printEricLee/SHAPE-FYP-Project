function updateDelivery(server, conn, message) {
    server.put('/api/delivery/:id', (req, res) => {
        const id = parseInt(req.params.id, 10);
        
        if (isNaN(id)) {
            res.send(message('error', 400, 'Invalid delivery ID'));
            res.end();
            return;
        }
        
        const { order_id, shipping_address_id, delivery_date, estimated_delivery_date, delivery_status, delivery_partner, tracking_number, delivery_address, contact_phone, notes } = req.body || {};
        const sql = `UPDATE deliveries SET
                    order_id = COALESCE($1, order_id),
                    shipping_address_id = COALESCE($2, shipping_address_id),
                    delivery_date = COALESCE($3, delivery_date),
                    estimated_delivery_date = COALESCE($4, estimated_delivery_date),
                    delivery_status = COALESCE($5, delivery_status),
                    delivery_partner = COALESCE($6, delivery_partner),
                    tracking_number = COALESCE($7, tracking_number),
                    delivery_address = COALESCE($8, delivery_address),
                    contact_phone = COALESCE($9, contact_phone),
                    notes = COALESCE($10, notes),
                    updated_at = CURRENT_TIMESTAMP
                 WHERE delivery_id = $11
                 RETURNING *;`;
        conn.query(sql, [order_id, shipping_address_id, delivery_date, estimated_delivery_date, delivery_status, delivery_partner, tracking_number, delivery_address, contact_phone, notes, id], (err, result) => {
            if (err) {
                res.send(message('error', 400, 'Database update error: ' + err.message));
                res.end();
                return;
            }
            if (result.rows.length === 0) {
                res.send(message('error', 404, 'Delivery not found'));
                res.end();
                return;
            }
            res.send(message('success', 200, null, result.rows[0]));
            res.end();
        });
    });
}

export { updateDelivery };
