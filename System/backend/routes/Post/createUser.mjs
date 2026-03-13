import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Save to /images/ at project root
        cb(null, path.resolve('./images'));
    },
    filename: (req, file, cb) => {
        // Use unique filename to avoid conflicts
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage });


function createUser(server, conn, message) {
    server.post('/api/users', upload.single('icon'), async (req, res) => {
        const { full_name, email, password_hash, phone, role, address_id } = req.body;
        // Save image path for DB and frontend
        const iconPath = req.file ? '/images/' + req.file.filename : null;

        if (!full_name) {
            res.send(message('error', 400, 'Missing required fields: full_name'));
            res.end();
            return;
        } else if (!email) {
            res.send(message('error', 400, 'Missing required fields: email'));
            res.end();
            return;
        } else if (!phone) {
            res.send(message('error', 400, 'Missing required fields: phone'));
            res.end();
            return;
        } else if (!password_hash) {
            res.send(message('error', 400, 'Missing required fields: password_hash'));
            res.end();
            return;
        } else if (!role) {
            res.send(message('error', 400, 'Missing required fields: role'));
            res.end();
            return;
        } else if (role !== 'customer' && role !== 'admin') {
            res.send(message('error', 400, 'Invalid role value: must be "customer" or "admin"'));
            res.end();
            return;
        }

        const sql = `INSERT INTO users (full_name, email, password_hash, phone, role, icon, address_id)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)
                     RETURNING * ;`;

        conn.query(sql, [full_name, email, password_hash, phone, role, iconPath, address_id],
            (err, result) => {
                if (err) {
                    res.send(message('error', 400, 'Database insert error: ' + err.message));
                    res.end();
                    return;
                }
                if (result.rows.length === 0) {
                    res.send(message('error', 400, 'The user could not be created.'));
                    res.end();
                    return;
                }
                // Return user data including icon path
                res.send(message('success', 201, null, result.rows[0]));
                res.end();
            });
    });
}

export { createUser };