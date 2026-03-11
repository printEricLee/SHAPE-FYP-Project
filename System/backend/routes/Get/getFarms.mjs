function getFarms(server, conn, message) {
    // Farm endpoints are not available with the current schema
    server.get('/api/farms',
        (req, res) => {
            res.send(message('error', 501, 'Farm data not available: farm table is not part of the current schema.'));
            res.end();
        }
    );

    server.get('/api/farms/:accreditNo',
        (req, res) => {
            res.send(message('error', 501, 'Farm data not available: farm table is not part of the current schema.'));
            res.end();
        }
    );

    server.get('/api/farms/area/:area',
        (req, res) => {
            res.send(message('error', 501, 'Farm data not available: farm table is not part of the current schema.'));
            res.end();
        }
    );
}

export { getFarms };
