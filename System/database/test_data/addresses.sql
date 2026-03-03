-- Sources:
--   • Street names & districts: Lands Department, HKSAR – official street index
--     (https://www.landsd.gov.hk)
--   • District divisions: Home Affairs Department, HKSAR – 18 District Councils
--     (https://www.had.gov.hk)
--   • Hong Kong has no postal/zip code system; we use district names as the "zip_code" column.
INSERT INTO addresses (address_id, street, city, state, zip_code, country, user_id)
VALUES
    (1, 'Flat 12A, 88 Hennessy Road, Wan Chai',       'Hong Kong Island', 'Wan Chai',         'N/A', 'Hong Kong SAR', 1),
    (2, 'Village House 3, Kam Tin, Pat Heung',          'New Territories',  'Yuen Long',        'N/A', 'Hong Kong SAR', 2),
    (3, 'Unit 2501, Tower 3, City One Shatin, Sha Tin', 'New Territories',  'Sha Tin',           'N/A', 'Hong Kong SAR', 3),
    (4, 'Room 801, 168 Nathan Road, Tsim Sha Tsui',    'Kowloon',          'Yau Tsim Mong',    'N/A', 'Hong Kong SAR', 4);

UPDATE users u
SET address_id = a.address_id
FROM addresses a
WHERE a.user_id = u.user_id
  AND u.address_id IS NULL;
