-- Shelf count demo for the pbi101 warehouse. Product names describe what the camera sees.
-- Expected units and prices are invented demo numbers.
CREATE SCHEMA stock;
GO
CREATE TABLE stock.products
(
    product_code       varchar(10)  NOT NULL,
    shelf              int          NOT NULL,   -- 1 = top, 4 = bottom
    position_from_left int          NOT NULL,
    product_name       varchar(80)  NOT NULL,
    looks_like         varchar(200) NOT NULL
);
GO
CREATE TABLE stock.expected_stock
(
    product_code   varchar(10)  NOT NULL,
    expected_units int          NOT NULL,
    unit_price     decimal(9,2) NOT NULL
);
GO
CREATE TABLE stock.shelf_counts
(
    count_id       varchar(30)  NOT NULL,
    counted_at     datetime2(0) NOT NULL,
    product_code   varchar(10)  NOT NULL,
    counted_units  int          NOT NULL,
    video_second   decimal(5,1) NULL,
    confidence     varchar(10)  NULL,
    note           varchar(200) NULL,
    source_video   varchar(100) NULL
);
GO
