-- MySQL dump for MedCore Pharmacy System
-- Import this file into phpMyAdmin to create tables and seed data

CREATE DATABASE IF NOT EXISTS pharmacy;
USE pharmacy;

CREATE TABLE IF NOT EXISTS suppliers (
  supplier_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  contact VARCHAR(255),
  address TEXT
);

CREATE TABLE IF NOT EXISTS medicines (
  medicine_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  category VARCHAR(120),
  supplier_id INT,
  price DECIMAL(10,2),
  stock INT,
<<<<<<< HEAD
  expiry DATE,
  image VARCHAR(255)
=======
  expiry DATE
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
);

CREATE TABLE IF NOT EXISTS customers (
  customer_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  contact VARCHAR(255),
  address TEXT
);

CREATE TABLE IF NOT EXISTS transactions (
  txn_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT,
  medicine_id INT,
  qty INT,
  unit_price DECIMAL(10,2),
  total DECIMAL(12,2),
  status VARCHAR(40),
<<<<<<< HEAD
  date DATETIME,
  payment_method VARCHAR(100),
  order_status VARCHAR(100)
=======
  date DATETIME
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
);

-- Users table (no seeded user here; use the PHP helper to create an admin)
CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(120) UNIQUE,
  password_hash VARCHAR(255),
  role VARCHAR(40)
);

-- Seed suppliers
INSERT INTO suppliers (supplier_id,name,contact,address) VALUES
(1,'Unilab Inc.','(02) 8858-1000','Mandaluyong, Metro Manila'),
(2,'Pfizer Philippines','(02) 8830-8900','Makati City, Metro Manila'),
(3,'MedoPhil Corp.','(032) 412-8800','Cebu City, Cebu'),
(4,'GlaxoSmithKline','(02) 8892-7100','Taguig City, Metro Manila'),
(5,'Novartis PH','(02) 8830-7700','Pasig City, Metro Manila');

-- Seed medicines
<<<<<<< HEAD
INSERT INTO medicines (medicine_id,name,category,supplier_id,price,stock,expiry,image) VALUES
(1,'Biogesic 500mg','Analgesic',1,8.00,200,'2026-12-31','Biogesic.webp'),
(2,'Amoxicillin 500mg','Antibiotic',2,15.50,8,'2025-09-30','Amoxicillin.jpeg'),
(3,'Kremil-S','Antacid',1,12.00,5,'2026-06-15','KremilS.webp'),
(4,'Claritin 10mg','Antihistamine',4,35.00,60,'2027-01-31','Claritin.avif'),
(5,'Tamiflu 75mg','Antiviral',2,185.00,20,'2026-03-20','Tamiflu.webp'),
(6,'Centrum Silver','Vitamin',3,42.00,90,'2027-08-01','Centrum.jpg'),
(7,'Mefenamic Acid','Analgesic',3,7.50,150,'2026-10-15','Mefenamic.webp'),
(8,'Losartan 50mg','Other',5,22.00,3,'2025-11-30','Losartan.webp'),
(9,'Vitamin C 500mg','Vitamin',3,5.00,300,'2027-12-01','VitamenC.jpg'),
(10,'Cetirizine 10mg','Antihistamine',4,18.00,45,'2026-07-20','Cetirizine.jpg');
=======
INSERT INTO medicines (medicine_id,name,category,supplier_id,price,stock,expiry) VALUES
(1,'Biogesic 500mg','Analgesic',1,8.00,200,'2026-12-31'),
(2,'Amoxicillin 500mg','Antibiotic',2,15.50,8,'2025-09-30'),
(3,'Kremil-S','Antacid',1,12.00,5,'2026-06-15'),
(4,'Claritin 10mg','Antihistamine',4,35.00,60,'2027-01-31'),
(5,'Tamiflu 75mg','Antiviral',2,185.00,20,'2026-03-20'),
(6,'Centrum Silver','Vitamin',3,42.00,90,'2027-08-01'),
(7,'Mefenamic Acid','Analgesic',3,7.50,150,'2026-10-15'),
(8,'Losartan 50mg','Other',5,22.00,3,'2025-11-30'),
(9,'Vitamin C 500mg','Vitamin',3,5.00,300,'2027-12-01'),
(10,'Cetirizine 10mg','Antihistamine',4,18.00,45,'2026-07-20');
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a

-- Seed customers
INSERT INTO customers (customer_id,name,contact,address) VALUES
(1,'Maria Santos','0917-123-4567','Lahug, Cebu City'),
(2,'Juan dela Cruz','0918-234-5678','Mandaue City, Cebu'),
(3,'Ana Reyes','0919-345-6789','Talisay City, Cebu'),
(4,'Pedro Bautista','0920-456-7890','Lapu-Lapu City, Cebu'),
(5,'Rosa Garcia','0921-567-8901','Minglanilla, Cebu'),
(6,'Walk-in Patient','N/A','N/A');

-- Seed transactions
<<<<<<< HEAD
INSERT INTO transactions (txn_id,customer_id,medicine_id,qty,unit_price,total,status,date,payment_method,order_status) VALUES
(1,1,1,10,8.00,80.00,'Completed','2026-05-01 09:12:00','Cash on Delivery','Received'),
(2,2,5,2,185.00,370.00,'Completed','2026-05-02 10:35:00','Cash on Delivery','Received'),
(3,3,4,3,35.00,105.00,'Completed','2026-05-03 11:00:00','Cash on Delivery','In Delivery'),
(4,4,7,20,7.50,150.00,'Completed','2026-05-05 14:20:00','Cash on Delivery','Processing'),
(5,1,9,5,5.00,25.00,'Completed','2026-05-07 08:55:00','Cash on Delivery','Received'),
(6,5,6,2,42.00,84.00,'Pending','2026-05-10 15:40:00','Cash on Delivery','Processing'),
(7,6,3,4,12.00,48.00,'Completed','2026-05-12 09:05:00','Cash on Delivery','Received'),
(8,2,10,1,18.00,18.00,'Refunded','2026-05-14 13:30:00','Cash on Delivery','Cancelled'),
(9,3,2,6,15.50,93.00,'Completed','2026-05-16 10:15:00','Cash on Delivery','Received'),
(10,4,8,30,22.00,660.00,'Completed','2026-05-18 16:45:00','Cash on Delivery','Processing');
=======
INSERT INTO transactions (txn_id,customer_id,medicine_id,qty,unit_price,total,status,date) VALUES
(1,1,1,10,8.00,80.00,'Completed','2026-05-01 09:12:00'),
(2,2,5,2,185.00,370.00,'Completed','2026-05-02 10:35:00'),
(3,3,4,3,35.00,105.00,'Completed','2026-05-03 11:00:00'),
(4,4,7,20,7.50,150.00,'Completed','2026-05-05 14:20:00'),
(5,1,9,5,5.00,25.00,'Completed','2026-05-07 08:55:00'),
(6,5,6,2,42.00,84.00,'Pending','2026-05-10 15:40:00'),
(7,6,3,4,12.00,48.00,'Completed','2026-05-12 09:05:00'),
(8,2,10,1,18.00,18.00,'Refunded','2026-05-14 13:30:00'),
(9,3,2,6,15.50,93.00,'Completed','2026-05-16 10:15:00'),
(10,4,8,30,22.00,660.00,'Completed','2026-05-18 16:45:00');
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a

-- Note: the default admin user `admin` / `admin123` is created automatically when the app runs.
