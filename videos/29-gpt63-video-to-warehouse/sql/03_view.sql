-- The latest count next to what the system expects. One row per product.
CREATE VIEW stock.shelf_status AS
WITH last_count AS (SELECT TOP (1) count_id FROM stock.shelf_counts ORDER BY counted_at DESC)
SELECT p.product_code, p.shelf, p.position_from_left, p.product_name,
       e.expected_units, c.counted_units,
       c.counted_units - e.expected_units AS difference,
       CASE WHEN c.counted_units IS NULL THEN 'Not counted'
            WHEN c.counted_units < e.expected_units THEN 'Missing'
            WHEN c.counted_units > e.expected_units THEN 'Extra'
            ELSE 'OK' END AS status,
       CASE WHEN c.counted_units < e.expected_units
            THEN (e.expected_units - c.counted_units) * e.unit_price ELSE 0 END AS missing_value,
       c.video_second, c.confidence, c.note, c.count_id, c.counted_at
FROM stock.products AS p
JOIN stock.expected_stock AS e ON e.product_code = p.product_code
LEFT JOIN stock.shelf_counts AS c ON c.product_code = p.product_code AND c.count_id = (SELECT count_id FROM last_count);
GO
