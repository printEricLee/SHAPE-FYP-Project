function setupPostRoutes(server, conn, message) {
	// Create a new user
	server.post('/api/users', (req, res) => {
		const { full_name, email, phone, role, password_hash, address_id } = req.body || {};
		
		if (!full_name || !email || !role) {
			res.send(message('error', 400, 'Missing required fields: full_name, email, role'));
			res.end();
			return;
		}
		
		const sql = `INSERT INTO users (full_name, email, phone, role, password_hash, address_id)
					 VALUES ($1, $2, $3, $4, COALESCE($5, 'password123'), $6)
					 RETURNING *;`;
		conn.query(sql, [full_name, email, phone, role, password_hash, address_id], (err, result) => {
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
		const { category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit_en, unit_tc, unit_sc, image_url, organic_certified } = req.body || {};
		
		if (!category_id || !name_en || !price || !unit_en) {
			res.send(message('error', 400, 'Missing required fields: category_id, name_en, price, unit_en'));
			res.end();
			return;
		}
		
		const sql = `INSERT INTO products (category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit_en, unit_tc, unit_sc, image_url, organic_certified)
					 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, 0), $11, $12, $13, $14, COALESCE($15, false))
					 RETURNING *;`;
		conn.query(sql, [category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, stock_quantity, unit_en, unit_tc, unit_sc, image_url, organic_certified], (err, result) => {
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
		const { customer_id, shipping_address_id, status, total_amount, notes } = req.body || {};
		
		if (!customer_id || !shipping_address_id || !total_amount) {
			res.send(message('error', 400, 'Missing required fields: customer_id, shipping_address_id, total_amount'));
			res.end();
			return;
		}
		
		const sql = `INSERT INTO orders (customer_id, shipping_address_id, status, total_amount, notes)
					 VALUES ($1, $2, COALESCE($3, 'pending'), $4, $5)
					 RETURNING *;`;
		conn.query(sql, [customer_id, shipping_address_id, status, total_amount, notes], (err, result) => {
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
		const { order_id, product_id, quantity, unit_price } = req.body || {};
		
		if (!order_id || !product_id || !quantity || !unit_price) {
			res.send(message('error', 400, 'Missing required fields: order_id, product_id, quantity, unit_price'));
			res.end();
			return;
		}
		
		const sql = `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
					 VALUES ($1, $2, $3, $4)
					 RETURNING *;`;
		conn.query(sql, [order_id, product_id, quantity, unit_price], (err, result) => {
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
