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
