DROP DATABASE IF EXISTS fixbee;
CREATE DATABASE fixbee CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fixbee;

CREATE TABLE users (
  user_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(100) NOT NULL,
  phone     VARCHAR(20),
  email     VARCHAR(150) NOT NULL UNIQUE,
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  area_name VARCHAR(100),
  city      VARCHAR(100)
);

CREATE TABLE customers (
  user_id      INT UNSIGNED PRIMARY KEY,
  home_address VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE providers (
  user_id         INT UNSIGNED PRIMARY KEY,
  business_name   VARCHAR(150) NOT NULL,
  office_address  VARCHAR(255),
  operating_hours VARCHAR(100),
  description     TEXT,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE services (
  service_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  service_name VARCHAR(150) NOT NULL,
  category     VARCHAR(100),
  product_type VARCHAR(100),
  description  TEXT
);

CREATE TABLE offers (
  provider_id INT UNSIGNED NOT NULL,
  service_id  INT UNSIGNED NOT NULL,
  price       DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (provider_id, service_id),
  FOREIGN KEY (provider_id) REFERENCES providers(user_id) ON DELETE CASCADE,
  FOREIGN KEY (service_id)  REFERENCES services(service_id) ON DELETE CASCADE
);

CREATE TABLE customer_support (
  support_id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tracking_id         VARCHAR(30) NOT NULL UNIQUE,
  customer_id         INT UNSIGNED NOT NULL,
  provider_id         INT UNSIGNED NOT NULL,
  service_id          INT UNSIGNED NOT NULL,
  support_type        VARCHAR(50),
  problem_description TEXT,
  pickup_mode         ENUM('self_dropoff','provider_pickup'),
  delivery_mode       ENUM('self_pickup','home_delivery'),
  current_status      VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(user_id),
  FOREIGN KEY (provider_id) REFERENCES providers(user_id),
  FOREIGN KEY (service_id)  REFERENCES services(service_id)
);

CREATE TABLE reviews (
  review_id  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  support_id INT UNSIGNED NOT NULL,
  rating     TINYINT UNSIGNED NOT NULL,
  feedback   TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (rating BETWEEN 1 AND 5),
  FOREIGN KEY (user_id)    REFERENCES users(user_id),
  FOREIGN KEY (support_id) REFERENCES customer_support(support_id) ON DELETE CASCADE
);

CREATE TABLE status_history (
  support_id INT UNSIGNED NOT NULL,
  seq_no     INT UNSIGNED NOT NULL,
  old_status VARCHAR(30),
  new_status VARCHAR(30) NOT NULL,
  remarks    VARCHAR(255),
  changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (support_id, seq_no),
  FOREIGN KEY (support_id) REFERENCES customer_support(support_id) ON DELETE CASCADE
);

-- Sample data (providers and services are added by you, since there is no sign-up)
INSERT INTO users (user_id, name, phone, email, area_name, city) VALUES
(1, 'Rahim Electronics', '01711000001', 'rahim@fixbee.test', 'Area One', 'Dhaka'),
(2, 'Karim Mobile Care', '01711000002', 'karim@fixbee.test', 'Area Two', 'Dhaka');

INSERT INTO providers (user_id, business_name, office_address, operating_hours, description) VALUES
(1, 'Rahim Electronics', 'Shop 12, Main Road', '9:00 AM - 8:00 PM', 'Laptop and home appliance repair'),
(2, 'Karim Mobile Care', 'Shop 5, Market Street', '10:00 AM - 9:00 PM', 'Mobile phone repair specialists');

INSERT INTO services (service_id, service_name, category, product_type, description) VALUES
(1, 'Screen Replacement', 'Electronics', 'Smartphone', 'Cracked or damaged screen replacement'),
(2, 'Battery Replacement', 'Electronics', 'Smartphone', 'New battery installation'),
(3, 'Laptop Servicing', 'Electronics', 'Laptop', 'Cleaning, thermal paste, and checkup'),
(4, 'AC Servicing', 'Home Appliances', 'Air Conditioner', 'Gas check and full cleaning');

INSERT INTO offers (provider_id, service_id, price) VALUES
(1, 3, 1800.00),
(1, 4, 2500.00),
(2, 1, 3500.00),
(2, 2, 1200.00);