-- Sources:
--   • Names: Common Hong Kong Cantonese names (Census and Statistics Dept, HKSAR – population by-census)
--   • Phone format: +852 XXXX XXXX (Office of the Communications Authority, HKSAR)
--   • Email domains: Common providers used in HK (Gmail, Yahoo HK, Outlook)
INSERT INTO users (user_id, full_name, email, password_hash, phone, address_id, role, is_active)
VALUES
    (1, 'Lee Ka Ho',   'taiman.chan@gmail.com',      '$2b$10$alicehash', '+85291234567', NULL, 'admin', TRUE),
    (2, 'Wong Siu Ming',  'siuming.wong@yahoo.com.hk', '$2b$10$bobhash',   '+85268123456', NULL, 'farmer',   TRUE),
    (3, 'Lee Ka Yan',     'kayan.lee@outlook.com',     '$2b$10$carahash',  '+85295678901', NULL, 'customer', TRUE);
