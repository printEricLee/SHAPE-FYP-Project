function setupPostRoutes(server, conn, message) {
	server.post('/users', (req, res) => {
		const { name, email, phone, role } = req.body || {};
		const sql = `INSERT INTO users (name, email, phone, role)
					 VALUES ($1, $2, $3, $4)
					 RETURNING *;`;
		conn.query(sql, [name, email, phone, role], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	server.post('/products', (req, res) => {
		const { farmer_id, name, category, price, stock_quantity, unit, organic_certified } = req.body || {};
		const sql = `INSERT INTO products (farmer_id, name, category, price, stock_quantity, unit, organic_certified)
					 VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, false))
					 RETURNING *;`;
		conn.query(sql, [farmer_id, name, category, price, stock_quantity, unit, organic_certified], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	server.post('/orders', (req, res) => {
		const { customer_id, status, total_amount, order_date } = req.body || {};
		const sql = `INSERT INTO orders (customer_id, status, total_amount, order_date)
					 VALUES ($1, COALESCE($2, 'pending'), $3, COALESCE($4, CURRENT_TIMESTAMP))
					 RETURNING *;`;
		conn.query(sql, [customer_id, status, total_amount, order_date], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	server.post('/order_items', (req, res) => {
		const { order_id, product_id, quantity, price } = req.body || {};
		const sql = `INSERT INTO order_items (order_id, product_id, quantity, price)
					 VALUES ($1, $2, $3, $4)
					 RETURNING *;`;
		conn.query(sql, [order_id, product_id, quantity, price], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	server.post('/payments', (req, res) => {
		const { order_id, payment_method, amount, status, payment_date } = req.body || {};
		const sql = `INSERT INTO payments (order_id, payment_method, amount, status, payment_date)
					 VALUES ($1, $2, $3, COALESCE($4, 'pending'), COALESCE($5, CURRENT_TIMESTAMP))
					 RETURNING *;`;
		conn.query(sql, [order_id, payment_method, amount, status, payment_date], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	server.post('/delivery', (req, res) => {
		const { order_id, delivery_date, delivery_status, delivery_partner } = req.body || {};
		const sql = `INSERT INTO delivery (order_id, delivery_date, delivery_status, delivery_partner)
					 VALUES ($1, $2, COALESCE($3, 'pending'), $4)
					 RETURNING *;`;
		conn.query(sql, [order_id, delivery_date, delivery_status, delivery_partner], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	server.post('/reviews', (req, res) => {
		const { customer_id, product_id, rating, comment, review_date } = req.body || {};
		const sql = `INSERT INTO reviews (customer_id, product_id, rating, comment, review_date)
					 VALUES ($1, $2, $3, $4, COALESCE($5, CURRENT_TIMESTAMP))
					 RETURNING *;`;
		conn.query(sql, [customer_id, product_id, rating, comment, review_date], (err, result) => {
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

export { setupPostRoutes };
