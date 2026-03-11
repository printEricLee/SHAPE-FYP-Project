function deletePayment(server, conn, message) {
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
}

export default deletePayment ;