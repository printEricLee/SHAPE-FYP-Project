function getFarmers(server, conn, message) {
    // Get products by farmer
    server.get('/api/farmers/:id/products',
        (req, res) => {
            res.send(message('error', 501, 'Farmer products not available: products are not linked to farmers in the current schema.'));
            res.end();
        }
    );
}

export { getFarmers };
