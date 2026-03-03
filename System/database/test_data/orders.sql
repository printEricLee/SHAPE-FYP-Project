-- Sources:
--   • Order amounts reflect updated HK retail prices (see products.sql sources)
--   • Delivery instructions reflect typical HK residential scenarios
INSERT INTO orders (
    order_id, customer_id, shipping_address_id, order_date, status, total_amount, notes
)
VALUES
    (1, 1, 1, '2026-01-20 10:15:00', 'confirmed', 49.00, 'Please leave with concierge desk at lobby'),
    (2, 3, 3, '2026-01-22 14:30:00', 'pending',   66.00, 'Call before delivery, gate code: 3812');
