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
