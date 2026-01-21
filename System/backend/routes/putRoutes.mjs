function setupPutRoutes(server, conn, message) {
	// Update user by ID
	server.put('/api/users/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid user ID'));
			res.end();
			return;
		}
		
		const { name, email, phone, role, password, address, avatar_url, is_active } = req.body || {};
		const sql = `UPDATE users SET
						name = COALESCE($1, name),
						email = COALESCE($2, email),
						phone = COALESCE($3, phone),
						role = COALESCE($4, role),
						password = COALESCE($5, password),
						address = COALESCE($6, address),
						avatar_url = COALESCE($7, avatar_url),
						is_active = COALESCE($8, is_active),
						updated_at = CURRENT_TIMESTAMP
					 WHERE user_id = $9
					 RETURNING *;`;
		conn.query(sql, [name, email, phone, role, password, address, avatar_url, is_active, id], (err, result) => {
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

	// Update product by ID
	server.put('/api/products/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid product ID'));
			res.end();
			return;
		}
		
		const { farmer_id, name, description, category, price, stock_quantity, unit, image_url, organic_certified, is_available } = req.body || {};
		const sql = `UPDATE products SET
						farmer_id = COALESCE($1, farmer_id),
						name = COALESCE($2, name),
						description = COALESCE($3, description),
						category = COALESCE($4, category),
						price = COALESCE($5, price),
						stock_quantity = COALESCE($6, stock_quantity),
						unit = COALESCE($7, unit),
						image_url = COALESCE($8, image_url),
						organic_certified = COALESCE($9, organic_certified),
						is_available = COALESCE($10, is_available),
						updated_at = CURRENT_TIMESTAMP
					 WHERE product_id = $11
					 RETURNING *;`;
		conn.query(sql, [farmer_id, name, description, category, price, stock_quantity, unit, image_url, organic_certified, is_available, id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database update error: ' + err.message));
				res.end();
				return;
			}
			if (result.rows.length === 0) {
				res.send(message('error', 404, 'Product not found'));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	// Update order by ID
	server.put('/api/orders/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid order ID'));
			res.end();
			return;
		}
		
		const { customer_id, status, total_amount, shipping_address, shipping_phone, notes } = req.body || {};
		const sql = `UPDATE orders SET
						customer_id = COALESCE($1, customer_id),
						status = COALESCE($2, status),
						total_amount = COALESCE($3, total_amount),
						shipping_address = COALESCE($4, shipping_address),
						shipping_phone = COALESCE($5, shipping_phone),
						notes = COALESCE($6, notes)
					 WHERE order_id = $7
					 RETURNING *;`;
		conn.query(sql, [customer_id, status, total_amount, shipping_address, shipping_phone, notes, id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database update error: ' + err.message));
				res.end();
				return;
			}
			if (result.rows.length === 0) {
				res.send(message('error', 404, 'Order not found'));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	// Update order item by ID
	server.put('/api/order_items/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid order item ID'));
			res.end();
			return;
		}
		
		const { order_id, product_id, quantity, price } = req.body || {};
		const sql = `UPDATE order_items SET
						order_id = COALESCE($1, order_id),
						product_id = COALESCE($2, product_id),
						quantity = COALESCE($3, quantity),
						price = COALESCE($4, price)
					 WHERE order_item_id = $5
					 RETURNING *;`;
		conn.query(sql, [order_id, product_id, quantity, price, id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database update error: ' + err.message));
				res.end();
				return;
			}
			if (result.rows.length === 0) {
				res.send(message('error', 404, 'Order item not found'));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	// Update payment by ID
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

	// Update delivery by ID
	server.put('/api/delivery/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid delivery ID'));
			res.end();
			return;
		}
		
		const { order_id, delivery_date, estimated_delivery_date, delivery_status, delivery_partner, tracking_number, delivery_address, contact_phone } = req.body || {};
		const sql = `UPDATE delivery SET
						order_id = COALESCE($1, order_id),
						delivery_date = COALESCE($2, delivery_date),
						estimated_delivery_date = COALESCE($3, estimated_delivery_date),
						delivery_status = COALESCE($4, delivery_status),
						delivery_partner = COALESCE($5, delivery_partner),
						tracking_number = COALESCE($6, tracking_number),
						delivery_address = COALESCE($7, delivery_address),
						contact_phone = COALESCE($8, contact_phone)
					 WHERE delivery_id = $9
					 RETURNING *;`;
		conn.query(sql, [order_id, delivery_date, estimated_delivery_date, delivery_status, delivery_partner, tracking_number, delivery_address, contact_phone, id], (err, result) => {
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

	// Update review by ID
	server.put('/api/reviews/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid review ID'));
			res.end();
			return;
		}
		
		const { customer_id, product_id, rating, comment } = req.body || {};
		
		if (rating !== undefined && (rating < 1 || rating > 5)) {
			res.send(message('error', 400, 'Rating must be between 1 and 5'));
			res.end();
			return;
		}
		
		const sql = `UPDATE reviews SET
						customer_id = COALESCE($1, customer_id),
						product_id = COALESCE($2, product_id),
						rating = COALESCE($3, rating),
						comment = COALESCE($4, comment)
					 WHERE review_id = $5
					 RETURNING *;`;
		conn.query(sql, [customer_id, product_id, rating, comment, id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database update error: ' + err.message));
				res.end();
				return;
			}
			if (result.rows.length === 0) {
				res.send(message('error', 404, 'Review not found'));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});
}

export { setupPutRoutes };
