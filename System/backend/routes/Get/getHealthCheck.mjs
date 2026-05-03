function getHealthCheck(server, conn, message) {
    server.get('/',
        (req, res) => {
            res.send(message('success', '0000', null, 'API is running'));
            res.end();
        }
    );
}

export { getHealthCheck };
