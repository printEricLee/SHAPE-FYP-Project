INSERT INTO products (
    product_id, category_id, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, unit, stock_quantity,
    organic_certified, is_available, image_url, created_by
)
VALUES
    (1,  1, 'Choi Sum', '菜心', '菜心',
     'Fresh Hong Kong choi sum (菜心), tender stems and sweet yellow flowers. A Cantonese stir-fry staple.',
     '新鮮香港菜心，嫩莖配甜黃花。廣東小炒必備食材。',
     '新鲜香港菜心，嫩茎配甜黄花。广东小炒必备食材。',
     12.00, 'bunch', 12, TRUE,  TRUE, 'product_images/Choi Sum.webp', 2),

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

-- HKORC Certification data for organic-certified products
-- Real HKORC certified operator data (source: hkorc-cert.org/en/list-of-certified-operations/)
UPDATE products SET cert_number = 'C09008', cert_body = 'Kam Kee Farm – Hong Kong Organic Resource Centre Certification Ltd. (HKORCC)', cert_expiry = '2027-03-11' WHERE product_id = 1;
UPDATE products SET cert_number = 'C04001', cert_body = 'New Life Farm – Hong Kong Organic Resource Centre Certification Ltd. (HKORCC)', cert_expiry = '2026-12-28' WHERE product_id = 2;
UPDATE products SET cert_number = 'C05017', cert_body = 'Tai Lung Organic Farm – Hong Kong Organic Resource Centre Certification Ltd. (HKORCC)', cert_expiry = '2026-12-28' WHERE product_id = 3;
UPDATE products SET cert_number = 'C09001', cert_body = 'Zen Organic Farm – Hong Kong Organic Resource Centre Certification Ltd. (HKORCC)', cert_expiry = '2026-07-09' WHERE product_id = 9;
UPDATE products SET cert_number = 'C13020', cert_body = 'Fai Kit Organic Farm – Hong Kong Organic Resource Centre Certification Ltd. (HKORCC)', cert_expiry = '2027-03-04' WHERE product_id = 13;

