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
