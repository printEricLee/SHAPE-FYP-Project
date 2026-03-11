function deleteReview(server, conn, message) {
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

export default deleteReview ;