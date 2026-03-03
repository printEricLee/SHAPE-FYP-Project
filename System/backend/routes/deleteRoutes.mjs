function setupDeleteRoutes(server, conn, message) {
	// Delete user by ID
	server.delete('/api/users/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid user ID'));
			res.end();
			return;
		}
		
		const sql = `DELETE FROM users WHERE user_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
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

	// Delete product by ID
	server.delete('/api/products/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid product ID'));
			res.end();
			return;
		}
		
		const sql = `DELETE FROM products WHERE product_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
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

	// Delete order by ID
	server.delete('/api/orders/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid order ID'));
			res.end();
			return;
		}
		
		const sql = `DELETE FROM orders WHERE order_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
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

	// Delete order item by ID
	server.delete('/api/order_items/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid order item ID'));
			res.end();
			return;
		}
		
		const sql = `DELETE FROM order_items WHERE order_item_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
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

	// Delete payment by ID
	server.delete('/api/payments/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid payment ID'));
			res.end();
			return;
		}
		
		const sql = `DELETE FROM payments WHERE payment_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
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

	// Delete delivery by ID
	server.delete('/api/delivery/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid delivery ID'));
			res.end();
			return;
		}
		
		const sql = `DELETE FROM deliveries WHERE delivery_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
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

	// Delete review by ID
	server.delete('/api/reviews/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		
		if (isNaN(id)) {
			res.send(message('error', 400, 'Invalid review ID'));
			res.end();
			return;
		}
		
		const sql = `DELETE FROM reviews WHERE review_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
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

export { setupDeleteRoutes };
