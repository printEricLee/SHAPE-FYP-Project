-- Users table test data
INSERT INTO users (user_id, full_name, email, password_hash, icon, phone, address_id, role, is_active)
VALUES
    (1, 'Lee Ka Ho',   'taiman.chan@gmail.com',      '$2b$10$alicehash', NULL, '+85291234567', NULL, 'admin', TRUE),
    (2, 'Wong Siu Ming',  'siuming.wong@yahoo.com.hk', '$2b$10$bobhash',   NULL, '+85268123456', NULL, 'farmer',   TRUE),
    (3, 'Lee Ka Yan',     'kayan.lee@outlook.com',     '$2b$10$carahash',  NULL, '+85295678901', NULL, 'customer', TRUE);
