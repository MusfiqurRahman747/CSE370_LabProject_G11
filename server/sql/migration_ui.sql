USE fixbee;

-- 1) Providers must be verified by the admin before they are listed
ALTER TABLE providers
  ADD COLUMN verification_status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  ADD COLUMN applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE providers SET verification_status = 'approved';

-- Normalize legacy sample categories and add examples for each directory category.
UPDATE services
   SET category = CASE
     WHEN category IN ('Mobile', 'Computer') THEN 'Electronics'
     WHEN category = 'Home Appliance' THEN 'Home Appliances'
     ELSE category
   END;

INSERT INTO services (service_name, category, product_type, description) VALUES
('Bicycle Repair', 'Bicycle', 'Bicycle', 'Repairs for common bicycle faults'),
('Furniture Repair', 'Furniture', 'Furniture', 'Repair and restoration of household furniture'),
('General Maintenance', 'General Maintenance', 'Home', 'General household repair and maintenance');

-- 2) Contact form messages
CREATE TABLE contact_messages (
  message_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL,
  subject    VARCHAR(150),
  message    TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3) Sample data (ids start at 101 so they never clash with your own test data)
INSERT INTO users (user_id, name, phone, email, area_name, city) VALUES
(101, 'CoolAir Solutions',   '01711000101', 'coolair@fixbee.test',  'Area Three', 'Dhaka'),
(102, 'TechFix Hub',         '01711000102', 'techfix@fixbee.test',  'Area One',   'Dhaka'),
(103, 'HomeCare Appliances', '01711000103', 'homecare@fixbee.test', 'Area Two',   'Dhaka'),
(104, 'Sajid Electric',      '01711000104', 'sajid@fixbee.test',    'Area Three', 'Dhaka'),
(105, 'Nadia Rahman',        '01811000105', 'nadia@example.test',   'Area One',   'Dhaka'),
(106, 'Imran Hossain',       '01811000106', 'imran@example.test',   'Area Two',   'Dhaka'),
(107, 'Sadia Akter',         '01811000107', 'sadia@example.test',   'Area Three', 'Dhaka');

INSERT INTO providers (user_id, business_name, office_address, operating_hours, description, verification_status) VALUES
(101, 'CoolAir Solutions',   'Plot 7, Green Road',  '8:00 AM - 7:00 PM',  'Air conditioner installation and servicing experts', 'approved'),
(102, 'TechFix Hub',         'Level 2, Tech Plaza', '10:00 AM - 8:00 PM', 'Laptops, phones and gadgets repaired fast',          'approved'),
(103, 'HomeCare Appliances', 'Shop 9, Central Mall', '9:00 AM - 9:00 PM', 'Fridge, AC and washing machine servicing',            'approved'),
(104, 'Sajid Electric',      'House 4, Lake Road',  '9:00 AM - 6:00 PM',  'Electrician applying to join FixBee',                'pending');

INSERT INTO offers (provider_id, service_id, price) VALUES
(101, 4, 2300.00),
(102, 3, 1500.00),
(102, 1, 3200.00),
(103, 4, 2700.00),
(103, 3, 2000.00),
(104, 3, 1400.00);

INSERT INTO offers (provider_id, service_id, price)
SELECT 102, service_id, 900.00 FROM services WHERE service_name = 'Bicycle Repair';
INSERT INTO offers (provider_id, service_id, price)
SELECT 103, service_id, 1500.00 FROM services WHERE service_name = 'Furniture Repair';
INSERT INTO offers (provider_id, service_id, price)
SELECT 101, service_id, 1000.00 FROM services WHERE service_name = 'General Maintenance';

INSERT INTO customers (user_id, home_address) VALUES
(105, 'House 5, Road 2'),
(106, 'Flat 3B, Lake View'),
(107, 'House 21, Sector 4');

INSERT INTO customer_support
  (support_id, tracking_id, customer_id, provider_id, service_id, support_type,
   problem_description, pickup_mode, delivery_mode, current_status) VALUES
(101, 'FB-SAMPLE0001', 105, 1,   3, 'Servicing', 'Laptop overheating and running slow', 'self_dropoff',    'self_pickup',   'completed'),
(102, 'FB-SAMPLE0002', 106, 101, 4, 'Servicing', 'AC is not cooling properly',          'provider_pickup', 'home_delivery', 'completed'),
(103, 'FB-SAMPLE0003', 107, 2,   1, 'Repair',    'Cracked phone screen',                'self_dropoff',    'self_pickup',   'completed');

INSERT INTO status_history (support_id, seq_no, old_status, new_status, remarks) VALUES
(101, 1, NULL,      'pending',   'Request created'),
(101, 2, 'pending', 'completed', 'Job finished'),
(102, 1, NULL,      'pending',   'Request created'),
(102, 2, 'pending', 'completed', 'Job finished'),
(103, 1, NULL,      'pending',   'Request created'),
(103, 2, 'pending', 'completed', 'Job finished');

INSERT INTO reviews (user_id, support_id, rating, feedback) VALUES
(105, 101, 5, 'My laptop was overheating badly. It was cleaned and running smoothly again the very next day, at a fair price.'),
(106, 102, 5, 'The technician came on time, explained the problem clearly and my AC is ice cold again. Highly recommended!'),
(107, 103, 4, 'Screen replaced quickly and it looks brand new. Easy to track the status online.');