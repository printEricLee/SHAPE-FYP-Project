function setupDeleteRoutes(server, conn, message) {
	server.delete('/users/:id', (req, res) => {
		const id = req.params.id;
		const sql = `DELETE FROM users WHERE user_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.delete('/products/:id', (req, res) => {
		const id = req.params.id;
		const sql = `DELETE FROM products WHERE product_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.delete('/orders/:id', (req, res) => {
		const id = req.params.id;
		const sql = `DELETE FROM orders WHERE order_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.delete('/order_items/:id', (req, res) => {
		const id = req.params.id;
		const sql = `DELETE FROM order_items WHERE order_item_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.delete('/payments/:id', (req, res) => {
		const id = req.params.id;
		const sql = `DELETE FROM payments WHERE payment_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.delete('/delivery/:id', (req, res) => {
		const id = req.params.id;
		const sql = `DELETE FROM delivery WHERE delivery_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});

	server.delete('/reviews/:id', (req, res) => {
		const id = req.params.id;
		const sql = `DELETE FROM reviews WHERE review_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.send(message('error', 400, 'Database delete error: ' + err.message));
				res.end();
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
			res.end();
		});
	});
}

export { setupDeleteRoutes };
