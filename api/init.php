<?php
require_once __DIR__ . '/db.php';
$db = getDb();

// Create tables
$db->exec("CREATE TABLE IF NOT EXISTS suppliers (
  supplier_id INTEGER PRIMARY KEY,
  name TEXT, contact TEXT, address TEXT
);");

$db->exec("CREATE TABLE IF NOT EXISTS medicines (
  medicine_id INTEGER PRIMARY KEY,
  name TEXT, category TEXT, supplier_id INTEGER, price REAL, stock INTEGER, expiry TEXT, image TEXT
);");

$db->exec("CREATE TABLE IF NOT EXISTS customers (
  customer_id INTEGER PRIMARY KEY,
  name TEXT, contact TEXT, address TEXT
);");

$db->exec("CREATE TABLE IF NOT EXISTS transactions (
  txn_id INTEGER PRIMARY KEY,
  customer_id INTEGER, medicine_id INTEGER, qty INTEGER, unit_price REAL, total REAL, status TEXT, date TEXT, payment_method TEXT, order_status TEXT
);");

// Users table for authentication
$db->exec("CREATE TABLE IF NOT EXISTS users (
  user_id INTEGER PRIMARY KEY,
  username TEXT UNIQUE,
  password_hash TEXT,
  role TEXT
);");

// Seed admin user if not exists
$u = $db->query("SELECT COUNT(*) as c FROM users")->fetch(PDO::FETCH_ASSOC)['c'];
if ($u == 0) {
    $hash = password_hash('admin123', PASSWORD_DEFAULT);
    $db->prepare('INSERT INTO users (username,password_hash,role) VALUES (?,?,?)')->execute(['admin', $hash, 'admin']);
}

// Seed data only if tables empty
$count = $db->query('SELECT COUNT(*) as c FROM suppliers')->fetch(PDO::FETCH_ASSOC)['c'];
if ($count == 0) {
    $suppliers = [
        [1, 'Unilab Inc.', '(02) 8858-1000', 'Mandaluyong, Metro Manila'],
        [2, 'Pfizer Philippines', '(02) 8830-8900', 'Makati City, Metro Manila'],
        [3, 'MedoPhil Corp.', '(032) 412-8800', 'Cebu City, Cebu'],
        [4, 'GlaxoSmithKline', '(02) 8892-7100', 'Taguig City, Metro Manila'],
        [5, 'Novartis PH', '(02) 8830-7700', 'Pasig City, Metro Manila']
    ];
    $stmt = $db->prepare('INSERT INTO suppliers (supplier_id,name,contact,address) VALUES (?,?,?,?)');
    foreach ($suppliers as $s)
        $stmt->execute($s);

    $medicines = [
        [1, 'Biogesic 500mg', 'Analgesic', 1, 8.00, 200, '2026-12-31', 'Biogesic.webp'],
        [2, 'Amoxicillin 500mg', 'Antibiotic', 2, 15.50, 8, '2025-09-30', 'Amoxicillin.jpeg'],
        [3, 'Kremil-S', 'Antacid', 1, 12.00, 5, '2026-06-15', 'KremilS.webp'],
        [4, 'Claritin 10mg', 'Antihistamine', 4, 35.00, 60, '2027-01-31', 'Claritin.avif'],
        [5, 'Tamiflu 75mg', 'Antiviral', 2, 185.00, 20, '2026-03-20', 'Tamiflu.webp'],
        [6, 'Centrum Silver', 'Vitamin', 3, 42.00, 90, '2027-08-01', 'Centrum.jpg'],
        [7, 'Mefenamic Acid', 'Analgesic', 3, 7.50, 150, '2026-10-15', 'Mefenamic.webp'],
        [8, 'Losartan 50mg', 'Other', 5, 22.00, 3, '2025-11-30', 'Losartan.webp'],
        [9, 'Vitamin C 500mg', 'Vitamin', 3, 5.00, 300, '2027-12-01', 'VitamenC.jpg'],
        [10, 'Cetirizine 10mg', 'Antihistamine', 4, 18.00, 45, '2026-07-20', 'Cetirizine.jpg']
    ];
    $stmt = $db->prepare('INSERT INTO medicines (medicine_id,name,category,supplier_id,price,stock,expiry,image) VALUES (?,?,?,?,?,?,?,?)');
    foreach ($medicines as $m)
        $stmt->execute($m);

    $customers = [
        [1, 'Walk-in Patient', 'N/A', 'N/A']
    ];
    $stmt = $db->prepare('INSERT INTO customers (customer_id,name,contact,address) VALUES (?,?,?,?)');
    foreach ($customers as $c)
        $stmt->execute($c);
}

echo "Initialized database.";
