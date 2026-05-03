INSERT INTO payments (
    payment_id, order_id, payment_method, amount, transaction_id, payment_date, status, notes
)
VALUES
    (1, 1, 'fps',         49.00, 'FPS20260120101500', '2026-01-20 10:20:00', 'completed', 'Paid via FPS (轉數快)'),
    (2, 2, 'credit_card', 66.00, NULL,                '2026-01-22 14:35:00', 'pending',   'Visa ending 4821');
