function setupPutRoutes(server, conn, message) {
	// Update user by ID
	server.put('/api/users/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid user ID'));
			res.end();
			return;
		}
		
		const { full_name, email, phone, role, password_hash, address_id, is_active } = req.body || {};
		const sql = `UPDATE users SET
					full_name = COALESCE($1, full_name),
					email = COALESCE($2, email),
					phone = COALESCE($3, phone),
					role = COALESCE($4, role),
					password_hash = COALESCE($5, password_hash),
					address_id = COALESCE($6, address_id),
					is_active = COALESCE($7, is_active),
					updated_at = CURRENT_TIMESTAMP
				 WHERE user_id = $8
				 RETURNING *;`;
		conn.query(sql, [full_name, email, phone, role, password_hash, address_id, is_active, id], (err, result) => {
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
		
		const { category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit_en, unit_tc, unit_sc, image_url, organic_certified, is_available } = req.body || {};
		const sql = `UPDATE products SET
					category_id = COALESCE($1, category_id),
					sku = COALESCE($2, sku),
					name_en = COALESCE($3, name_en),
					name_tc = COALESCE($4, name_tc),
					name_sc = COALESCE($5, name_sc),
					description_en = COALESCE($6, description_en),
					description_tc = COALESCE($7, description_tc),
					description_sc = COALESCE($8, description_sc),
					price = COALESCE($9, price),
					stock_quantity = COALESCE($10, stock_quantity),
					unit_en = COALESCE($11, unit_en),
					unit_tc = COALESCE($12, unit_tc),
					unit_sc = COALESCE($13, unit_sc),
					image_url = COALESCE($14, image_url),
					organic_certified = COALESCE($15, organic_certified),
					is_available = COALESCE($16, is_available),
					updated_at = CURRENT_TIMESTAMP
				 WHERE product_id = $17
				 RETURNING *;`;
		conn.query(sql, [category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit_en, unit_tc, unit_sc, image_url, organic_certified, is_available, id], (err, result) => {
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
		
		const { customer_id, shipping_address_id, status, total_amount, notes } = req.body || {};
		const sql = `UPDATE orders SET
					customer_id = COALESCE($1, customer_id),
					shipping_address_id = COALESCE($2, shipping_address_id),
					status = COALESCE($3, status),
					total_amount = COALESCE($4, total_amount),
					notes = COALESCE($5, notes),
					updated_at = CURRENT_TIMESTAMP
				 WHERE order_id = $6
				 RETURNING *;`;
		conn.query(sql, [customer_id, shipping_address_id, status, total_amount, notes, id], (err, result) => {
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
		
		const { order_id, product_id, quantity, unit_price } = req.body || {};
		const sql = `UPDATE order_items SET
					order_id = COALESCE($1, order_id),
					product_id = COALESCE($2, product_id),
					quantity = COALESCE($3, quantity),
					unit_price = COALESCE($4, unit_price)
				 WHERE order_item_id = $5
				 RETURNING *;`;
		conn.query(sql, [order_id, product_id, quantity, unit_price, id], (err, result) => {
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
					notes = COALESCE($10, notes)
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
