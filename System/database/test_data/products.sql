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
    product_id, category_id, sku, name_en, name_tc, name_sc, description_en, description_tc, description_sc, price, unit_en, unit_tc, unit_sc, stock_quantity,
    organic_certified, is_available, image_url
)
VALUES
    (1,  1, 'L001', 'Choi Sum', '菜心', '菜心',
     'Fresh Hong Kong choi sum (菜心), tender stems and sweet yellow flowers. A Cantonese stir-fry staple.',
     '新鮮香港菜心，嫩莖配甜黃花。廣東小炒必備食材。',
     '新鲜香港菜心，嫩茎配甜黄花。广东小炒必备食材。',
     12.00, 'bunch', '紮', '扎', 150, TRUE,  TRUE, 'https://images.unsplash.com/photo-1518164147695-36c13dd568f5?auto=format&fit=crop&w=800&q=80'),

    (2,  1, 'L002', 'Bok Choy', '白菜', '白菜',
     'Baby bok choy (白菜), crisp white stems with dark green leaves. Perfect for soups and stir-fries.',
     '小白菜，爽脆白莖配深綠色葉子。適合煲湯及小炒。',
     '小白菜，爽脆白茎配深绿色叶子。适合煲汤及小炒。',
     10.00, 'bunch', '紮', '扎', 200, TRUE,  TRUE, 'https://images.unsplash.com/photo-1598030304671-5aa1d6f21128?auto=format&fit=crop&w=800&q=80'),

    (3,  1, 'L003', 'Chinese Spinach', '紅莧菜', '红苋菜',
     'Red-stem amaranth (莧菜), rich in iron and calcium. Popular in Cantonese home cooking.',
     '紅莧菜，含豐富鐵質和鈣質。廣東家常菜常用食材。',
     '红苋菜，含丰富铁质和钙质。广东家常菜常用食材。',
     8.00, 'bunch', '紮', '扎', 100, TRUE,  TRUE, 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80'),

    (4,  1, 'L004', 'Water Spinach', '通菜', '通菜',
     'Ong choy / hollow-stem morning glory (通菜). Classic garlic stir-fry vegetable.',
     '通菜（蕹菜），空心莖蔬菜。經典蒜蓉炒通菜。',
     '通菜（蕹菜），空心茎蔬菜。经典蒜蓉炒通菜。',
     9.00, 'bunch', '紮', '扎',  60, FALSE, TRUE, 'https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=800&q=80'),

    (5,  1, 'L005', 'Chinese Kale', '芥蘭', '芥兰',
     'Gai lan (芥蘭) with thick stems, lightly bitter and crunchy. Often served with oyster sauce.',
     '芥蘭，粗莖微苦爽脆。常配蠔油上碟。',
     '芥兰，粗茎微苦爽脆。常配蚝油上碟。',
     14.00, 'bunch', '紮', '扎', 110, FALSE, TRUE, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80'),

    (6,  2, 'R001', 'White Radish', '白蘿蔔', '白萝卜',
     'Daikon radish (白蘿蔔), essential for Cantonese soups, turnip cakes, and braised dishes.',
     '白蘿蔔，廣東煲湯、蘿蔔糕及燜煮菜式必備。',
     '白萝卜，广东煲汤、萝卜糕及焖煮菜式必备。',
     8.00, 'kg', '公斤', '公斤',    250, FALSE, TRUE, 'https://images.unsplash.com/photo-1766243929836-588107a369bb?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'),

    (7,  2, 'R002', 'Carrot', '紅蘿蔔', '红萝卜',
     'Sweet orange carrots (紅蘿蔔), locally grown in the New Territories.',
     '甜橙色紅蘿蔔，新界本地種植。',
     '甜橙色红萝卜，新界本地种植。',
     10.00, 'kg', '公斤', '公斤',    300, FALSE, TRUE, 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=800&q=80'),

    (8,  2, 'R003', 'Lotus Root', '蓮藕', '莲藕',
     'Crunchy lotus root (蓮藕), perfect for stir-fry, soup, and dim sum.',
     '爽脆蓮藕，適合小炒、煲湯及點心。',
     '爽脆莲藕，适合小炒、煲汤及点心。',
     28.00, 'kg', '公斤', '公斤',     80, FALSE, TRUE, 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=800&q=80'),

    (9,  2, 'R004', 'Sweet Potato', '番薯', '番薯',
     'Japanese purple-skin sweet potato (番薯), popular in HK wet markets.',
     '日本紫皮番薯，香港街市熱賣。',
     '日本紫皮番薯，香港街市热卖。',
     12.00, 'kg', '公斤', '公斤',    180, TRUE,  TRUE, 'https://images.unsplash.com/photo-1744659749700-c4213f840355?q=80&w=1331&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'),

    (10, 2, 'R005', 'Taro', '芋頭', '芋头',
     'Large taro root (芋頭), starchy and fragrant. Used in dim sum and festival dishes.',
     '大芋頭，粉糯香濃。常用於點心及節慶菜式。',
     '大芋头，粉糯香浓。常用于点心及节庆菜式。',
     16.00, 'kg', '公斤', '公斤',     15, FALSE, TRUE, 'https://images.unsplash.com/photo-1590165482129-1b8b27698780?auto=format&fit=crop&w=800&q=80'),

    (11, 3, 'F001', 'Tomato', '番茄', '番茄',
     'Vine-ripened tomatoes (番茄), juicy and sweet. Egg-and-tomato stir-fry classic.',
     '藤熟番茄，多汁香甜。番茄炒蛋經典菜式。',
     '藤熟番茄，多汁香甜。番茄炒蛋经典菜式。',
     15.00, 'kg', '公斤', '公斤',    160, FALSE, TRUE, 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=800&q=80'),

    (12, 3, 'F002', 'Bell Pepper', '燈籠椒', '灯笼椒',
     'Mixed colour bell peppers (燈籠椒) – red, yellow, green.',
     '彩色燈籠椒——紅、黃、綠三色。',
     '彩色灯笼椒——红、黄、绿三色。',
     22.00, 'kg', '公斤', '公斤',     90, FALSE, TRUE, 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=800&q=80'),

    (13, 3, 'F003', 'Cucumber', '青瓜', '青瓜',
     'Fresh Japanese cucumber (青瓜), thin-skinned and crunchy.',
     '新鮮日本青瓜，皮薄爽脆。',
     '新鲜日本青瓜，皮薄爽脆。',
     10.00, 'kg', '公斤', '公斤',    220, TRUE,  TRUE, 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=800&q=80'),

    (14, 3, 'F004', 'Bitter Melon', '苦瓜', '苦瓜',
     'Chinese bitter gourd (苦瓜), classic with black bean sauce and spare rib stir-fry.',
     '涼瓜（苦瓜），經典豆豉鯪魚炆涼瓜及排骨炒涼瓜。',
     '凉瓜（苦瓜），经典豆豉鲮鱼焖凉瓜及排骨炒凉瓜。',
     14.00, 'kg', '公斤', '公斤',     45, FALSE, TRUE, 'https://images.unsplash.com/photo-1739903760973-4731a8e79a03?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'),

    (15, 3, 'F005', 'Winter Melon', '冬瓜', '冬瓜',
     'Large winter melon (冬瓜), sold in sliced portions. Ideal for Cantonese soup.',
     '大冬瓜，切件出售。廣東老火湯必備。',
     '大冬瓜，切件出售。广东老火汤必备。',
     6.00, 'kg', '公斤', '公斤',    130, FALSE, TRUE, 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80');

