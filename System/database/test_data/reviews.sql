-- Reviews from customer_id 1 (Chan Tai Man) and customer_id 3 (Lee Ka Yan)
INSERT INTO reviews (
    review_id, customer_id, product_id, rating, comment, review_date
)
VALUES
    (1, 1, 1,  5, 'Very fresh choi sum! Stir-fried with garlic, tasted as good as the wet market.', '2026-01-22 09:00:00'),
    (2, 3, 11, 4, 'Tomatoes were juicy and sweet, perfect for egg-and-tomato stir-fry.', '2026-01-23 16:10:00'),
    (3, 1, 7,  5, 'Carrots were crunchy and great for ABC soup.', '2026-01-24 11:30:00'),
    (4, 3, 2,  4, 'Bok choy was perfectly fresh, no wilting at all.', '2026-01-25 14:00:00'),
    (5, 1, 13, 5, 'Love these cucumbers, thin-skinned and crunchy — better than supermarket ones!', '2026-01-26 10:20:00');
