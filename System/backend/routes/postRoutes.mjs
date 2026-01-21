function setupPostRoutes(server, conn, message) {
	// Create a new user
	server.post('/api/users', (req, res) => {
		const { name, email, phone, role, password, address } = req.body || {};
		
		if (!name || !email || !role) {
			res.send(message('error', 400, 'Missing required fields: name, email, role'));
			res.end();
			return;
		}
		
		const sql = `INSERT INTO users (name, email, phone, role, password, address)
					 VALUES ($1, $2, $3, $4, COALESCE($5, 'password123'), $6)
					 RETURNING *;`;
		conn.query(sql, [name, email, phone, role, password, address], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	// Create a new product
	server.post('/api/products', (req, res) => {
		const { farmer_id, name, description, category, price, stock_quantity, unit, image_url, organic_certified } = req.body || {};
		
		if (!name || !price || !unit) {
			res.send(message('error', 400, 'Missing required fields: name, price, unit'));
			res.end();
			return;
		}
		
		const sql = `INSERT INTO products (farmer_id, name, description, category, price, stock_quantity, unit, image_url, organic_certified)
					 VALUES ($1, $2, $3, $4, $5, COALESCE($6, 0), $7, $8, COALESCE($9, false))
					 RETURNING *;`;
		conn.query(sql, [farmer_id, name, description, category, price, stock_quantity, unit, image_url, organic_certified], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	// Create a new order
	server.post('/api/orders', (req, res) => {
		const { customer_id, status, total_amount, shipping_address, shipping_phone, notes } = req.body || {};
		
		if (!customer_id || !total_amount) {
			res.send(message('error', 400, 'Missing required fields: customer_id, total_amount'));
			res.end();
			return;
		}
		
		const sql = `INSERT INTO orders (customer_id, status, total_amount, shipping_address, shipping_phone, notes)
					 VALUES ($1, COALESCE($2, 'pending'), $3, $4, $5, $6)
					 RETURNING *;`;
		conn.query(sql, [customer_id, status, total_amount, shipping_address, shipping_phone, notes], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	// Create a new order item
	server.post('/api/order_items', (req, res) => {
		const { order_id, product_id, quantity, price } = req.body || {};
		
		if (!order_id || !product_id || !quantity || !price) {
			res.send(message('error', 400, 'Missing required fields: order_id, product_id, quantity, price'));
			res.end();
			return;
		}
		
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

	// Create a new payment
	server.post('/api/payments', (req, res) => {
		const { order_id, payment_method, amount, transaction_id, status, notes } = req.body || {};
		
		if (!order_id || !payment_method || !amount) {
			res.send(message('error', 400, 'Missing required fields: order_id, payment_method, amount'));
			res.end();
			return;
		}
		
		const sql = `INSERT INTO payments (order_id, payment_method, amount, transaction_id, status, notes)
					 VALUES ($1, $2, $3, $4, COALESCE($5, 'pending'), $6)
					 RETURNING *;`;
		conn.query(sql, [order_id, payment_method, amount, transaction_id, status, notes], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	// Create a new delivery
	server.post('/api/delivery', (req, res) => {
		const { order_id, delivery_date, estimated_delivery_date, delivery_status, delivery_partner, tracking_number, delivery_address, contact_phone } = req.body || {};
		
		if (!order_id) {
			res.send(message('error', 400, 'Missing required field: order_id'));
			res.end();
			return;
		}
		
		const sql = `INSERT INTO delivery (order_id, delivery_date, estimated_delivery_date, delivery_status, delivery_partner, tracking_number, delivery_address, contact_phone)
					 VALUES ($1, $2, $3, COALESCE($4, 'pending'), $5, $6, $7, $8)
					 RETURNING *;`;
		conn.query(sql, [order_id, delivery_date, estimated_delivery_date, delivery_status, delivery_partner, tracking_number, delivery_address, contact_phone], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database insert error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 201, null, result.rows[0]));
			res.end();
		});
	});

	// Create a new review
	server.post('/api/reviews', (req, res) => {
		const { customer_id, product_id, rating, comment } = req.body || {};
		
		if (!customer_id || !product_id || !rating) {
			res.send(message('error', 400, 'Missing required fields: customer_id, product_id, rating'));
			res.end();
			return;
		}
		
		if (rating < 1 || rating > 5) {
			res.send(message('error', 400, 'Rating must be between 1 and 5'));
			res.end();
			return;
		}
		
		const sql = `INSERT INTO reviews (customer_id, product_id, rating, comment)
					 VALUES ($1, $2, $3, $4)
					 RETURNING *;`;
		conn.query(sql, [customer_id, product_id, rating, comment], (err, result) => {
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
