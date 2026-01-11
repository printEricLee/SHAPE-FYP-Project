function setupPutRoutes(server, conn, message) {
	server.put('/users/:id', (req, res) => {
		const id = req.params.id;
		const { name, email, phone, role } = req.body || {};
		const sql = `UPDATE users SET
						name = COALESCE($1, name),
						email = COALESCE($2, email),
						phone = COALESCE($3, phone),
						role = COALESCE($4, role)
					 WHERE user_id = $5
					 RETURNING *;`;
		conn.query(sql, [name, email, phone, role, id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database update error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.put('/products/:id', (req, res) => {
		const id = req.params.id;
		const { farmer_id, name, category, price, stock_quantity, unit, organic_certified } = req.body || {};
		const sql = `UPDATE products SET
						farmer_id = COALESCE($1, farmer_id),
						name = COALESCE($2, name),
						category = COALESCE($3, category),
						price = COALESCE($4, price),
						stock_quantity = COALESCE($5, stock_quantity),
						unit = COALESCE($6, unit),
						organic_certified = COALESCE($7, organic_certified)
					 WHERE product_id = $8
					 RETURNING *;`;
		conn.query(sql, [farmer_id, name, category, price, stock_quantity, unit, organic_certified, id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database update error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.put('/orders/:id', (req, res) => {
		const id = req.params.id;
		const { customer_id, status, total_amount, order_date } = req.body || {};
		const sql = `UPDATE orders SET
						customer_id = COALESCE($1, customer_id),
						status = COALESCE($2, status),
						total_amount = COALESCE($3, total_amount),
						order_date = COALESCE($4, order_date)
					 WHERE order_id = $5
					 RETURNING *;`;
		conn.query(sql, [customer_id, status, total_amount, order_date, id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database update error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.put('/order_items/:id', (req, res) => {
		const id = req.params.id;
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
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.put('/payments/:id', (req, res) => {
		const id = req.params.id;
		const { order_id, payment_method, amount, status, payment_date } = req.body || {};
		const sql = `UPDATE payments SET
						order_id = COALESCE($1, order_id),
						payment_method = COALESCE($2, payment_method),
						amount = COALESCE($3, amount),
						status = COALESCE($4, status),
						payment_date = COALESCE($5, payment_date)
					 WHERE payment_id = $6
					 RETURNING *;`;
		conn.query(sql, [order_id, payment_method, amount, status, payment_date, id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database update error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.put('/delivery/:id', (req, res) => {
		const id = req.params.id;
		const { order_id, delivery_date, delivery_status, delivery_partner } = req.body || {};
		const sql = `UPDATE delivery SET
						order_id = COALESCE($1, order_id),
						delivery_date = COALESCE($2, delivery_date),
						delivery_status = COALESCE($3, delivery_status),
						delivery_partner = COALESCE($4, delivery_partner)
					 WHERE delivery_id = $5
					 RETURNING *;`;
		conn.query(sql, [order_id, delivery_date, delivery_status, delivery_partner, id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database update error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.put('/reviews/:id', (req, res) => {
		const id = req.params.id;
		const { customer_id, product_id, rating, comment, review_date } = req.body || {};
		const sql = `UPDATE reviews SET
						customer_id = COALESCE($1, customer_id),
						product_id = COALESCE($2, product_id),
						rating = COALESCE($3, rating),
						comment = COALESCE($4, comment),
						review_date = COALESCE($5, review_date)
					 WHERE review_id = $6
					 RETURNING *;`;
		conn.query(sql, [customer_id, product_id, rating, comment, review_date, id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database update error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});
}

export { setupPutRoutes };
