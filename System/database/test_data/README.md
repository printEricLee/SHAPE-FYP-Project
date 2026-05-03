# Database Test Data Sources

Initialization Message: This database test_data README is synchronized with the current SHAPE database seed/test data set as of 2026-05-02.

This file contains the full source of all SQL files in this folder.

## addresses.sql

-- Sources:
--   • Street names & districts: Lands Department, HKSAR – official street index
--     (https://www.landsd.gov.hk)
--   • District divisions: Home Affairs Department, HKSAR – 18 District Councils
--     (https://www.had.gov.hk)
INSERT INTO addresses (address_id, street, city, state, postal_code, country, user_id)
VALUES
	(1, 'Flat 12A, 88 Hennessy Road, Wan Chai',       'Hong Kong Island', 'Wan Chai',         'N/A', 'Hong Kong SAR', 1),
	(2, 'Village House 3, Kam Tin, Pat Heung',          'New Territories',  'Yuen Long',        'N/A', 'Hong Kong SAR', 2),
	(3, 'Unit 2501, Tower 3, City One Shatin, Sha Tin', 'New Territories',  'Sha Tin',           'N/A', 'Hong Kong SAR', 3);

UPDATE users u
SET address_id = a.address_id
FROM addresses a
WHERE a.user_id = u.user_id
  AND u.address_id IS NULL;

## categories.sql

-- Sources:
--   • Category classification follows AFCD "Common Vegetables in Hong Kong" guide
--     (https://www.afcd.gov.hk)
INSERT INTO categories (category_id, name, description)
VALUES
	(1, 'leafy', 'Leafy vegetables (葉菜類) such as choi sum, bok choy, gai lan'),
	(2, 'root',  'Root vegetables (根莖類) like radish, carrot, taro, lotus root'),
	(3, 'fruit', 'Fruit-type vegetables (果菜類) such as tomato, cucumber, bitter melon');

## delivery.sql

-- Sources:
--   • SF Express (順豐速運) – Hong Kong's largest express delivery company
--     (https://www.sf-express.com/hk/en/)
--   • Lalamove – popular same-day delivery platform in HK
--     (https://www.lalamove.com/hong-kong)
--   • Tracking number format: SF Express uses 'SF' prefix with 12-digit numbers
INSERT INTO deliveries (
	delivery_id, order_id, shipping_address_id, delivery_date,
	estimated_delivery_date, delivery_status, delivery_partner,
	tracking_number, delivery_address, contact_phone, notes
)
VALUES
	(1, 1, 1, '2026-01-21', '2026-01-21', 'delivered', 'SF Express', 'SF1234567890',
	 'Flat 12A, 88 Hennessy Road, Wan Chai, Hong Kong', '+85291234567', 'Delivered to lobby concierge'),
	(2, 2, 3, NULL, '2026-01-24', 'pending', 'Lalamove', NULL,
	 'Unit 2501, Tower 3, City One Shatin, Sha Tin, N.T.', '+85295678901', 'Awaiting dispatch – call before arrival');

## order_items.sql

-- Order 1 total: (2 × $12.00) + (1.5 × $10.00) = $24.00 + $15.00 = $39.00
--   (plus $10 delivery fee handled separately; order total_amount = $49.00)
-- Order 2 total: (2 × $15.00) + (3.0 × $12.00) = $30.00 + $36.00 = $66.00
INSERT INTO order_items (
	order_item_id, order_id, product_id, quantity, unit_price
)
VALUES
	(1, 1, 1,  2.0, 12.00),   -- 2 bunches Choi Sum
	(2, 1, 7,  1.5, 10.00),   -- 1.5 kg Carrot
	(3, 2, 11, 2.0, 15.00),   -- 2 kg Tomato
	(4, 2, 9,  3.0, 12.00);   -- 3 kg Sweet Potato

## orders.sql

-- Sources:
--   • Order amounts reflect updated HK retail prices (see products.sql sources)
--   • Delivery instructions reflect typical HK residential scenarios
INSERT INTO orders (
	order_id, customer_id, shipping_address_id, order_date, status, total_amount, notes
)
VALUES
	(1, 1, 1, '2026-01-20 10:15:00', 'confirmed', 49.00, 'Please leave with concierge desk at lobby'),
	(2, 3, 3, '2026-01-22 14:30:00', 'pending',   66.00, 'Call before delivery, gate code: 3812');

## payments.sql

-- Sources:
--   • Payment methods: Common HK retail payment channels
--     - FPS (Faster Payment System / 轉數快) – launched by HKMA in 2018
--       (https://www.hkma.gov.hk/eng/key-functions/international-financial-centre/financial-market-infrastructure/faster-payment-system-fps/)
--     - Credit card (Visa / Mastercard) – widely used for online grocery orders
--     - Cash on delivery – still common for wet-market-style deliveries
INSERT INTO payments (
	payment_id, order_id, payment_method, amount, transaction_id, payment_date, status, notes
)
VALUES
	(1, 1, 'fps',         49.00, 'FPS20260120101500', '2026-01-20 10:20:00', 'completed', 'Paid via FPS (轉數快)'),
	(2, 2, 'credit_card', 66.00, NULL,                '2026-01-22 14:35:00', 'pending',   'Visa ending 4821');

## products.sql

-- Sources:
--   • Vegetable wholesale prices: Vegetable Marketing Organisation (VMO), Cheung Sha Wan
--     Wholesale Food Market daily price reports (https://www.vmo.org)
--   • Retail price references: Consumer Council, HKSAR – Online Price Watch supermarket
--     survey (https://www.consumer.org.hk/en/shopping/online-price-watch)
--   • Organic certification info: AFCD Accredited Farm Scheme
--     (https://www.afcd.gov.hk)
--   • Product descriptions: AFCD "Common Vegetables in Hong Kong" educational materials
--   • Images: Unsplash (https://unsplash.com) – free-to-use under Unsplash licence
--
--   Typical HK wet-market retail prices (2024-2025):
--     Leafy greens (per catty / ~600g): $8 – $18 HKD
--     Root vegetables (per catty): $5 – $20 HKD
--     Fruit-type vegetables (per catty): $6 – $18 HKD
--   Prices below are per-bunch (~500g) or per-kg as labelled.
INSERT INTO products (
	product_id, category_id, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, unit, stock_quantity,
	organic_certified, is_available, image_url, created_by
)
VALUES
	(1,  1, 'Choi Sum', '菜心', '菜心',
	 'Fresh Hong Kong choi sum (菜心), tender stems and sweet yellow flowers. A Cantonese stir-fry staple.',
	 '新鮮香港菜心，嫩莖配甜黃花。廣東小炒必備食材。',
	 '新鲜香港菜心，嫩茎配甜黄花。广东小炒必备食材。',
	 12.00, 'bunch', 150, TRUE,  TRUE, 'product_images/Choi Sum.webp', 2),

	(2,  1, 'Bok Choy', '白菜', '白菜',
	 'Baby bok choy (白菜), crisp white stems with dark green leaves. Perfect for soups and stir-fries.',
	 '小白菜，爽脆白莖配深綠色葉子。適合煲湯及小炒。',
	 '小白菜，爽脆白茎配深绿色叶子。适合煲汤及小炒。',
	 10.00, 'bunch', 200, TRUE,  TRUE, 'product_images/Bok Choy.jpg', 2),

	(3,  1, 'Chinese Spinach', '紅莧菜', '红苋菜',
	 'Red-stem amaranth (莧菜), rich in iron and calcium. Popular in Cantonese home cooking.',
	 '紅莧菜，含豐富鐵質和鈣質。廣東家常菜常用食材。',
	 '红苋菜，含丰富铁质和钙质。广东家常菜常用食材。',
	 8.00, 'bunch', 100, TRUE,  TRUE, 'product_images/Chinese Spinach.jpg', 2),

	(4,  1, 'Water Spinach', '通菜', '通菜',
	 'Ong choy / hollow-stem morning glory (通菜). Classic garlic stir-fry vegetable.',
	 '通菜（蕹菜），空心莖蔬菜。經典蒜蓉炒通菜。',
	 '通菜（蕹菜），空心茎蔬菜。经典蒜蓉炒通菜。',
	 9.00, 'bunch',  60, FALSE, TRUE, 'product_images/Water Spinach.jpg', 2),

	(5,  1, 'Chinese Kale', '芥蘭', '芥兰',
	 'Gai lan (芥蘭) with thick stems, lightly bitter and crunchy. Often served with oyster sauce.',
	 '芥蘭，粗莖微苦爽脆。常配蠔油上碟。',
	 '芥兰，粗茎微苦爽脆。常配蚝油上碟。',
	 14.00, 'bunch', 110, FALSE, TRUE, 'product_images/Chinese Kale.jpg', 2),

	(6,  2, 'White Radish', '白蘿蔔', '白萝卜',
	 'Daikon radish (白蘿蔔), essential for Cantonese soups, turnip cakes, and braised dishes.',
	 '白蘿蔔，廣東煲湯、蘿蔔糕及燜煮菜式必備。',
	 '白萝卜，广东煲汤、萝卜糕及焖煮菜式必备。',
	 8.00, 'kg',    250, FALSE, TRUE, 'product_images/White Radish.jpg', 2),

	(7,  2, 'Carrot', '紅蘿蔔', '红萝卜',
	 'Sweet orange carrots (紅蘿蔔), locally grown in the New Territories.',
	 '甜橙色紅蘿蔔，新界本地種植。',
	 '甜橙色红萝卜，新界本地种植。',
	 10.00, 'kg',    300, FALSE, TRUE, 'product_images/Carrot.jpg', 2),

	(8,  2, 'Lotus Root', '蓮藕', '莲藕',
	 'Crunchy lotus root (蓮藕), perfect for stir-fry, soup, and dim sum.',
	 '爽脆蓮藕，適合小炒、煲湯及點心。',
	 '爽脆莲藕，适合小炒、煲汤及点心。',
	 28.00, 'kg',     80, FALSE, TRUE, 'product_images/Lotus Root.webp', 2),

	(9,  2, 'Sweet Potato', '番薯', '番薯',
	 'Japanese purple-skin sweet potato (番薯), popular in HK wet markets.',
	 '日本紫皮番薯，香港街市熱賣。',
	 '日本紫皮番薯，香港街市热卖。',
	 12.00, 'kg',    180, TRUE,  TRUE, 'product_images/Sweet Potato.jpg', 2),

	(10, 2, 'Taro', '芋頭', '芋头',
	 'Large taro root (芋頭), starchy and fragrant. Used in dim sum and festival dishes.',
	 '大芋頭，粉糯香濃。常用於點心及節慶菜式。',
	 '大芋头，粉糯香浓。常用于点心及节庆菜式。',
	 16.00, 'kg',     15, FALSE, TRUE, 'product_images/Taro.webp', 2),

	(11, 3, 'Tomato', '番茄', '番茄',
	 'Vine-ripened tomatoes (番茄), juicy and sweet. Egg-and-tomato stir-fry classic.',
	 '藤熟番茄，多汁香甜。番茄炒蛋經典菜式。',
	 '藤熟番茄，多汁香甜。番茄炒蛋经典菜式。',
	 15.00, 'kg',    160, FALSE, TRUE, 'product_images/Tomato.jpg', 2),

	(12, 3, 'Bell Pepper', '燈籠椒', '灯笼椒',
	 'Mixed colour bell peppers (燈籠椒) – red, yellow, green.',
	 '彩色燈籠椒——紅、黃、綠三色。',
	 '彩色灯笼椒——红、黄、绿三色。',
	 22.00, 'kg',     90, FALSE, TRUE, 'product_images/Bell Pepper.jpg', 2),

	(13, 3, 'Cucumber', '青瓜', '青瓜',
	 'Fresh Japanese cucumber (青瓜), thin-skinned and crunchy.',
	 '新鮮日本青瓜，皮薄爽脆。',
	 '新鲜日本青瓜，皮薄爽脆。',
	 10.00, 'kg',    220, TRUE,  TRUE, 'product_images/Cucumber.jpg', 2),

	(14, 3, 'Bitter Melon', '苦瓜', '苦瓜',
	 'Chinese bitter gourd (苦瓜), classic with black bean sauce and spare rib stir-fry.',
	 '涼瓜（苦瓜），經典豆豉鯪魚炆涼瓜及排骨炒涼瓜。',
	 '凉瓜（苦瓜），经典豆豉鲮鱼焖凉瓜及排骨炒凉瓜。',
	 14.00, 'kg',     45, FALSE, TRUE, 'product_images/Bitter Melon.jpg', 2),

	(15, 3, 'Winter Melon', '冬瓜', '冬瓜',
	 'Large winter melon (冬瓜), sold in sliced portions. Ideal for Cantonese soup.',
	 '大冬瓜，切件出售。廣東老火湯必備。',
	 '大冬瓜，切件出售。广东老火汤必备。',
	 6.00, 'kg',    130, FALSE, TRUE, 'product_images/Winter Melon.jpg', 2);

## reviews.sql

-- Reviews from customer_id 1 (Chan Tai Man) and customer_id 3 (Lee Ka Yan)
INSERT INTO reviews (
	review_id, customer_id, product_id, rating, comment, review_date
)
VALUES
	(1, 1, 1,  5, 'Very fresh choi sum! Stir-fried with garlic, tasted as good as the wet market.', '2026-01-22 09:00:00'),
	(2, 3, 1,  4, 'Choi sum was crisp and sweet, will buy again.', '2026-01-28 12:00:00'),
	(3, 3, 2,  4, 'Bok choy was perfectly fresh, no wilting at all.', '2026-01-25 14:00:00'),
	(4, 1, 2,  5, 'Great bok choy, very tender and tasty.', '2026-01-29 09:30:00'),
	(5, 1, 3,  5, 'Chinese spinach was soft and flavorful, perfect for soup.', '2026-01-30 10:00:00'),
	(6, 3, 3,  4, 'Nice amaranth, good for stir-fry.', '2026-02-01 15:00:00'),
	(7, 1, 4,  4, 'Water spinach was fresh and crunchy.', '2026-02-02 11:00:00'),
	(8, 3, 4,  5, 'Loved the ong choy, classic taste!', '2026-02-03 13:00:00'),
	(9, 1, 5,  5, 'Chinese kale was thick and crunchy, just right.', '2026-02-04 10:30:00'),
	(10, 3, 5,  4, 'Gai lan was a bit bitter but very fresh.', '2026-02-05 14:30:00'),
	(11, 1, 6,  4, 'White radish was sweet and soft after boiling.', '2026-02-06 09:45:00'),
	(12, 3, 6,  5, 'Daikon was perfect for soup, will buy again.', '2026-02-07 16:00:00'),
	(13, 1, 7,  5, 'Carrots were crunchy and great for ABC soup.', '2026-01-24 11:30:00'),
	(14, 3, 7,  4, 'Carrots were sweet and fresh.', '2026-02-08 10:00:00'),
	(15, 1, 8,  4, 'Lotus root was crunchy, good for stir-fry.', '2026-02-09 12:00:00'),
	(16, 3, 8,  5, 'Very nice lotus root, perfect for soup.', '2026-02-10 13:30:00'),
	(17, 1, 9,  5, 'Sweet potatoes were soft and sweet, great for dessert.', '2026-02-11 11:00:00'),
	(18, 3, 9,  4, 'Japanese sweet potato was tasty and fresh.', '2026-02-12 15:00:00'),
	(19, 1, 10, 4, 'Taro was starchy and fragrant, good for hotpot.', '2026-02-13 10:00:00'),
	(20, 3, 10, 5, 'Loved the taro, very creamy texture.', '2026-02-14 14:00:00'),
	(21, 1, 11, 4, 'Tomatoes were juicy and sweet, perfect for egg-and-tomato stir-fry.', '2026-01-23 16:10:00'),
	(22, 3, 11, 5, 'Tomatoes were fresh and flavorful.', '2026-02-15 12:00:00'),
	(23, 1, 12, 5, 'Bell peppers were colorful and crisp.', '2026-02-16 09:00:00'),
	(24, 3, 12, 4, 'Nice bell peppers, good for salad.', '2026-02-17 13:00:00'),
	(25, 1, 13, 5, 'Love these cucumbers, thin-skinned and crunchy — better than supermarket ones!', '2026-01-26 10:20:00'),
	(26, 3, 13, 4, 'Cucumbers were fresh and juicy.', '2026-02-18 11:00:00'),
	(27, 1, 14, 4, 'Bitter melon was fresh, not too bitter.', '2026-02-19 10:00:00'),
	(28, 3, 14, 5, 'Great bitter melon, perfect for stir-fry.', '2026-02-20 14:00:00'),
	(29, 1, 15, 5, 'Winter melon was soft and mild, great for soup.', '2026-02-21 09:00:00'),
	(30, 3, 15, 4, 'Nice winter melon, very fresh.', '2026-02-22 12:00:00');

## users.sql

-- Users table test data
INSERT INTO users (user_id, full_name, email, password_hash, phone, address_id, role, is_active)
VALUES
	(1, 'Lee Ka Ho',   'taiman.chan@gmail.com',      '$2b$10$alicehash', '+85291234567', NULL, 'admin', TRUE),
	(2, 'Wong Siu Ming',  'siuming.wong@yahoo.com.hk', '$2b$10$bobhash', '+85268123456', NULL, 'farmer',   TRUE),
	(3, 'Lee Ka Yan',     'kayan.lee@outlook.com',     '$2b$10$carahash', '+85295678901', NULL, 'customer', TRUE);

