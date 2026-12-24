USE fixbee;

CREATE TABLE categories (
  category_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL UNIQUE,
  description   VARCHAR(255)
);

INSERT INTO categories (category_name, description) VALUES
('Electronics',         'Phones, laptops, TVs and other gadgets'),
('Home Appliances',     'Air conditioners, fridges, washing machines and ovens'),
('Bicycle',             'Brakes, gears, tyres and chains'),
('Furniture',           'Chairs, tables, beds, sofas and cabinets'),
('General Maintenance', 'Plumbing, wiring and small jobs around the home');

INSERT IGNORE INTO categories (category_name)
SELECT DISTINCT category FROM services WHERE category IS NOT NULL AND category <> '';

ALTER TABLE services ADD COLUMN category_id INT UNSIGNED NULL AFTER service_name;

UPDATE services s
  JOIN categories c ON c.category_name = s.category
   SET s.category_id = c.category_id;

UPDATE services
   SET category_id = (SELECT category_id FROM categories WHERE category_name = 'General Maintenance')
 WHERE category_id IS NULL;

ALTER TABLE services MODIFY category_id INT UNSIGNED NOT NULL;
ALTER TABLE services
  ADD CONSTRAINT fk_services_category
  FOREIGN KEY (category_id) REFERENCES categories(category_id);
ALTER TABLE services DROP COLUMN category;

ALTER TABLE users MODIFY email VARCHAR(150) NULL;

UPDATE customer_support
   SET current_status = CASE current_status
     WHEN 'in_repair' THEN 'in_progress'
     WHEN 'ready'     THEN 'in_progress'
     WHEN 'cancelled' THEN 'rejected'
     ELSE current_status END;

UPDATE status_history
   SET old_status = CASE old_status
         WHEN 'in_repair' THEN 'in_progress'
         WHEN 'ready'     THEN 'in_progress'
         WHEN 'cancelled' THEN 'rejected'
         ELSE old_status END,
       new_status = CASE new_status
         WHEN 'in_repair' THEN 'in_progress'
         WHEN 'ready'     THEN 'in_progress'
         WHEN 'cancelled' THEN 'rejected'
         ELSE new_status END;

ALTER TABLE customer_support
  MODIFY current_status ENUM('pending','accepted','in_progress','completed','rejected')
  NOT NULL DEFAULT 'pending';

INSERT INTO services (service_name, category_id, product_type, description)
SELECT x.service_name, c.category_id, x.product_type, x.description
  FROM (
    SELECT 'TV Repair' AS service_name, 'Electronics' AS category_name, 'Television' AS product_type,
           'No picture, no sound, or power faults on LED and LCD TVs' AS description
    UNION ALL SELECT 'Refrigerator Repair', 'Home Appliances', 'Refrigerator',
           'Not cooling, gas refill, compressor and thermostat faults'
    UNION ALL SELECT 'Washing Machine Repair', 'Home Appliances', 'Washing Machine',
           'Drum, motor, drainage and water inlet problems'
    UNION ALL SELECT 'Brake and Gear Tune-up', 'Bicycle', 'Bicycle',
           'Brake pads, cable tension and gear alignment'
    UNION ALL SELECT 'Puncture Repair', 'Bicycle', 'Bicycle',
           'Tube patching or replacement for flat tyres'
    UNION ALL SELECT 'Sofa Repair', 'Furniture', 'Sofa',
           'Broken frames, springs, foam and upholstery'
    UNION ALL SELECT 'Plumbing Repair', 'General Maintenance', 'Home',
           'Leaking taps, blocked drains and pipe repairs'
    UNION ALL SELECT 'Electrical Wiring', 'General Maintenance', 'Home',
           'Switches, sockets, fans and faulty wiring'
  ) x
  JOIN categories c ON c.category_name = x.category_name;

INSERT INTO users (user_id, name, phone, email, area_name, city) VALUES
(108, 'Chattala Cycle Works',  '01711000108', 'cycle@fixbee.test',    'Agrabad',   'Chattogram'),
(109, 'Mirpur Fix Point',      '01711000109', 'mirpur@fixbee.test',   'Mirpur',    'Dhaka'),
(110, 'Woodcraft Restore',     '01711000110', 'woodcraft@fixbee.test','Dhanmondi', 'Dhaka'),
(111, 'Port City Electronics', '01711000111', 'portcity@fixbee.test', 'GEC Circle','Chattogram');

INSERT INTO providers (user_id, business_name, office_address, operating_hours, description, verification_status) VALUES
(108, 'Chattala Cycle Works',  'Shop 3, Agrabad Access Road', '9:00 AM - 8:00 PM',  'Bicycle servicing, tyres and parts', 'approved'),
(109, 'Mirpur Fix Point',      'Section 10, Road 2',          '10:00 AM - 9:00 PM', 'Phones, TVs and small appliances',   'approved'),
(110, 'Woodcraft Restore',     'House 14, Road 7',            '9:00 AM - 6:00 PM',  'Furniture repair and polishing',      'approved'),
(111, 'Port City Electronics', 'Level 1, GEC Tower',          '10:00 AM - 8:00 PM', 'Laptop, phone and TV repair',         'approved');

INSERT INTO offers (provider_id, service_id, price)
SELECT x.provider_id, s.service_id, x.price
  FROM (
    SELECT 109 AS provider_id, 'Screen Replacement' AS service_name, 3000.00 AS price
    UNION ALL SELECT 111, 'Screen Replacement',     3400.00
    UNION ALL SELECT 109, 'Battery Replacement',    1100.00
    UNION ALL SELECT 102, 'Battery Replacement',    1300.00
    UNION ALL SELECT 111, 'Laptop Servicing',       1600.00
    UNION ALL SELECT 109, 'TV Repair',              2200.00
    UNION ALL SELECT 111, 'TV Repair',              2500.00
    UNION ALL SELECT 1,   'TV Repair',              2400.00
    UNION ALL SELECT 103, 'Refrigerator Repair',    2800.00
    UNION ALL SELECT 101, 'Refrigerator Repair',    3100.00
    UNION ALL SELECT 1,   'Refrigerator Repair',    2600.00
    UNION ALL SELECT 103, 'Washing Machine Repair', 2400.00
    UNION ALL SELECT 109, 'Washing Machine Repair', 2100.00
    UNION ALL SELECT 108, 'Bicycle Repair',          700.00
    UNION ALL SELECT 108, 'Brake and Gear Tune-up',  500.00
    UNION ALL SELECT 102, 'Brake and Gear Tune-up',  650.00
    UNION ALL SELECT 108, 'Puncture Repair',         150.00
    UNION ALL SELECT 102, 'Puncture Repair',         200.00
    UNION ALL SELECT 110, 'Furniture Repair',       1200.00
    UNION ALL SELECT 110, 'Sofa Repair',            3500.00
    UNION ALL SELECT 103, 'Sofa Repair',            4000.00
    UNION ALL SELECT 101, 'Plumbing Repair',         800.00
    UNION ALL SELECT 104, 'Plumbing Repair',         700.00
    UNION ALL SELECT 103, 'General Maintenance',    1100.00
    UNION ALL SELECT 104, 'Electrical Wiring',       900.00
    UNION ALL SELECT 101, 'Electrical Wiring',      1000.00
    UNION ALL SELECT 109, 'Electrical Wiring',       850.00
  ) x
  JOIN services s ON s.service_name = x.service_name;
