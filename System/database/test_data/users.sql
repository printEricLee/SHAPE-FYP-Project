-- Users table test data
INSERT INTO users (user_id, full_name, email, password_hash, phone, address_id, role, is_active)
VALUES
    (1, 'Lee Ka Ho',   'taiman.chan@gmail.com',      '$2b$10$alicehash', '+85291234567', NULL, 'admin', TRUE),
    (2, 'Wong Siu Ming',  'siuming.wong@yahoo.com.hk', '$2b$10$bobhash', '+85268123456', NULL, 'farmer',   TRUE),
    (3, 'Lee Ka Yan',     'kayan.lee@outlook.com',     '$2b$10$carahash', '+85295678901', NULL, 'customer', TRUE);
