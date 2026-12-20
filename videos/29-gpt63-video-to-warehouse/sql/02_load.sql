INSERT INTO stock.products (product_code, shelf, position_from_left, product_name, looks_like) VALUES
('S1-1', 1, 1, 'Kit box number 3',        'White and tan box with a big number 3'),
('S1-2', 1, 2, 'Swirl shampoo',           'Brown bottle, black cap, red and white swirl label'),
('S1-3', 1, 3, 'Clear mist spray',        'Clear bottle with pale aqua liquid and a white pump'),
('S1-4', 1, 4, 'Dark milk spray',         'Dark bottle with a spray nozzle'),
('S1-5', 1, 5, 'Black hairspray can',     'Black aerosol cans, one short and the rest tall'),
('S1-6', 1, 6, 'White styling spray',     'White bottle with a pump, next to the black cans'),
('S2-1', 2, 1, 'Cleanser box',            'White and gray upright carton, left end of the shelf'),
('S2-2', 2, 2, 'Kit box number 5',        'White and purple box with a big number 5'),
('S2-3', 2, 3, 'Eye mask box',            'Teal and white box, All Eyes on You'),
('S2-4', 2, 4, 'Large cream shampoo',     'Large bottle, cream liquid, black cap and black label'),
('S2-5', 2, 5, 'Cuticle oil box',         'Small red box'),
('S2-6', 2, 6, 'Blue candle box',         'Dark blue square box, stacked'),
('S3-1', 3, 1, 'Gold oil spray',          'Clear bottle with gold liquid, black collar, gray spray nozzle'),
('S3-2', 3, 2, 'Small dark spray',        'Small dark bottle with a gray spray nozzle'),
('S3-3', 3, 3, 'White conditioner jar',   'White jar with a black lid and a black label, stacked'),
('S3-4', 3, 4, 'Dark oil box',            'Tall brown and gold box'),
('S3-5', 3, 5, 'Black hair butter jar',   'Black jar, stacked as a pyramid'),
('S3-6', 3, 6, 'Swirl shampoo',           'Brown bottle, black cap, red and white swirl label'),
('S4-1', 4, 1, 'Brown cream tube',        'Brown squeeze tube with a white grid label'),
('S4-2', 4, 2, 'Silver star box',         'Silver carton with a red star pattern'),
('S4-3', 4, 3, 'Botanical shampoo',       'Brown bottle, black cap, white and purple plant label'),
('S4-4', 4, 4, 'Navy serum box',          'Dark blue carton with a dropper picture'),
('S4-5', 4, 5, 'Pink flat box',           'Flat pale pink box, stacked under the yellow packs'),
('S4-6', 4, 6, 'Kit box number 4',        'White and rust box with a big number 4');
GO
INSERT INTO stock.expected_stock (product_code, expected_units, unit_price) VALUES
('S1-1', 2, 39.00), ('S1-2', 3, 24.00), ('S1-3', 4, 19.00), ('S1-4', 5, 27.00), ('S1-5', 3, 18.00), ('S1-6', 3, 16.00),
('S2-1', 2, 34.00), ('S2-2', 4, 39.00), ('S2-3', 3, 15.00), ('S2-4', 9, 29.00), ('S2-5', 6, 12.00), ('S2-6', 2, 32.00),
('S3-1', 12, 36.00), ('S3-2', 5, 21.00), ('S3-3', 6, 33.00), ('S3-4', 2, 41.00), ('S3-5', 10, 35.00), ('S3-6', 5, 24.00),
('S4-1', 4, 22.00), ('S4-2', 6, 14.00), ('S4-3', 6, 26.00), ('S4-4', 6, 45.00), ('S4-5', 2, 17.00), ('S4-6', 2, 39.00);
GO
