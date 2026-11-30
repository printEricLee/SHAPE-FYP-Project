function deleteProduct(server, conn, message) {
	server.delete('/api/products/:id', (req, res) => {
		const id = parseInt(req.params.id, 10);
		if (isNaN(id)) {
			res.status(400).send(message('error', 400, 'Invalid product ID'));
			return;
		}
		const sql = `DELETE FROM products WHERE product_id = $1 RETURNING *;`;
		conn.query(sql, [id], (err, result) => {
			if (err) {
				res.status(500).send(message('error', 500, 'Database delete error: ' + err.message));
				return;
			}
			if (result.rows.length === 0) {
				res.status(404).send(message('error', 404, 'Product not found'));
				return;
			}
			res.send(message('success', 200, null, result.rows[0]));
		});
	});
}

export default deleteProduct ;