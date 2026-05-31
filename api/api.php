<?php
require_once __DIR__ . '/db.php';
$db = getDb();

function ensureAdminUser($db)
{
    $driver = $db->getAttribute(PDO::ATTR_DRIVER_NAME);
    if ($driver === 'mysql') {
        $db->exec('CREATE TABLE IF NOT EXISTS users (
            user_id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(120) UNIQUE,
            password_hash VARCHAR(255),
            role VARCHAR(40),
            customer_id INT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');

        $hasCustomerId = $db->query("SHOW COLUMNS FROM users LIKE 'customer_id'")->fetch(PDO::FETCH_ASSOC);
        if (!$hasCustomerId) {
            $db->exec('ALTER TABLE users ADD COLUMN customer_id INT NULL');
        }
    } else {
        $db->exec('CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password_hash TEXT,
            role TEXT,
            customer_id INTEGER
        )');

        $columns = $db->query("PRAGMA table_info(users)")->fetchAll(PDO::FETCH_ASSOC);
        $hasCustomerId = false;
        foreach ($columns as $col) {
            if ($col['name'] === 'customer_id') {
                $hasCustomerId = true;
                break;
            }
        }
        if (!$hasCustomerId) {
            $db->exec('ALTER TABLE users ADD COLUMN customer_id INTEGER');
        }
    }

    $count = $db->query('SELECT COUNT(*) AS c FROM users')->fetch(PDO::FETCH_ASSOC)['c'] ?? 0;
    $adminCheck = $db->prepare('SELECT COUNT(*) AS c FROM users WHERE username = ?');
    $adminCheck->execute(['admin']);
    $adminExists = $adminCheck->fetch(PDO::FETCH_ASSOC)['c'] ?? 0;
    if (empty($adminExists)) {
        $hash = password_hash('admin123', PASSWORD_DEFAULT);
        $stmt = $db->prepare('INSERT INTO users (username,password_hash,role) VALUES (?,?,?)');
        $stmt->execute(['admin', $hash, 'admin']);
    }
}

ensureAdminUser($db);

// Read JSON body when present
$body = null;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents('php://input');
    $body = $raw ? json_decode($raw, true) : null;
}

// session started in db.php
$action = $_GET['action'] ?? 'get_all';

function requireAuth()
{
    if (empty($_SESSION['user_id']))
        jsonResponse(['ok' => false, 'error' => 'Authentication required']);
}

switch ($action) {
    case 'get_all':
        $sup = $db->query('SELECT * FROM suppliers')->fetchAll(PDO::FETCH_ASSOC);
        $med = $db->query('SELECT * FROM medicines')->fetchAll(PDO::FETCH_ASSOC);
<<<<<<< HEAD
        if (isset($_SESSION['role']) && $_SESSION['role'] === 'admin') {
            $cus = $db->query('SELECT * FROM customers')->fetchAll(PDO::FETCH_ASSOC);
            $txn = $db->query('SELECT * FROM transactions')->fetchAll(PDO::FETCH_ASSOC);
        } else if (isset($_SESSION['customer_id'])) {
            $stmtC = $db->prepare('SELECT * FROM customers WHERE customer_id = ?');
            $stmtC->execute([$_SESSION['customer_id']]);
            $cus = $stmtC->fetchAll(PDO::FETCH_ASSOC);

            $stmtT = $db->prepare('SELECT * FROM transactions WHERE customer_id = ?');
            $stmtT->execute([$_SESSION['customer_id']]);
            $txn = $stmtT->fetchAll(PDO::FETCH_ASSOC);
        } else {
            $cus = [];
            $txn = [];
        }
=======
        $cus = $db->query('SELECT * FROM customers')->fetchAll(PDO::FETCH_ASSOC);
        $txn = $db->query('SELECT * FROM transactions')->fetchAll(PDO::FETCH_ASSOC);
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
        jsonResponse(['suppliers' => $sup, 'medicines' => $med, 'customers' => $cus, 'transactions' => $txn]);
        break;

    case 'login':
        $u = $body['username'] ?? '';
        $p = $body['password'] ?? '';
        if (!$u || !$p)
            jsonResponse(['ok' => false, 'error' => 'Missing credentials']);
        $stmt = $db->prepare('SELECT * FROM users WHERE username = ?');
        $stmt->execute([$u]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($user && password_verify($p, $user['password_hash'])) {
            $_SESSION['user_id'] = $user['user_id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['role'] = $user['role'] ?? 'user';
            $_SESSION['customer_id'] = $user['customer_id'] ?? null;
            jsonResponse(['ok' => true, 'username' => $user['username'], 'role' => $user['role'], 'customer_id' => $_SESSION['customer_id']]);
        }
        jsonResponse(['ok' => false, 'error' => 'Invalid credentials']);
        break;

    case 'logout':
        session_unset();
        session_destroy();
        jsonResponse(['ok' => true]);
        break;

    case 'current_user':
        if (!empty($_SESSION['user_id']))
            jsonResponse(['ok' => true, 'username' => $_SESSION['username'], 'role' => $_SESSION['role'] ?? 'user', 'customer_id' => $_SESSION['customer_id'] ?? null]);
        jsonResponse(['ok' => false]);
        break;

    case 'register':
        $u = trim($body['username'] ?? '');
        $p = $body['password'] ?? '';
        $name = trim($body['full_name'] ?? '');
        $contact = trim($body['contact'] ?? '');
        $address = trim($body['address'] ?? '');
        if (!$u || !$p || !$name || !$contact || !$address)
            jsonResponse(['ok' => false, 'error' => 'All registration fields are required']);
        $stmt = $db->prepare('SELECT user_id FROM users WHERE username = ?');
        $stmt->execute([$u]);
        if ($stmt->fetch(PDO::FETCH_ASSOC))
            jsonResponse(['ok' => false, 'error' => 'Username already exists']);
        $hash = password_hash($p, PASSWORD_DEFAULT);
        $db->prepare('INSERT INTO users (username,password_hash,role) VALUES (?,?,?)')->execute([$u, $hash, 'user']);
        $userId = $db->lastInsertId();
        $db->prepare('INSERT INTO customers (name,contact,address) VALUES (?,?,?)')->execute([$name, $contact, $address]);
        $customerId = $db->lastInsertId();
        $db->prepare('UPDATE users SET customer_id = ? WHERE user_id = ?')->execute([$customerId, $userId]);
        $_SESSION['user_id'] = $userId;
        $_SESSION['username'] = $u;
        $_SESSION['role'] = 'user';
        $_SESSION['customer_id'] = $customerId;
        jsonResponse(['ok' => true, 'username' => $u, 'role' => 'user', 'customer_id' => $customerId]);
        break;

    case 'add_medicine':
        requireAuth();
        $m = $body;
        $stmt = $db->prepare('INSERT INTO medicines (name,category,supplier_id,price,stock,expiry) VALUES (?,?,?,?,?,?)');
        $stmt->execute([$m['name'], $m['category'], $m['supplier_id'], $m['price'], $m['stock'], $m['expiry']]);
        jsonResponse(['ok' => true]);
        break;

    case 'delete_medicine':
        requireAuth();
        $id = $body['medicine_id'] ?? null;
        if ($id) {
            $db->prepare('DELETE FROM medicines WHERE medicine_id = ?')->execute([$id]);
        }
        jsonResponse(['ok' => true]);
        break;

    case 'add_customer':
        requireAuth();
        $c = $body;
        $db->prepare('INSERT INTO customers (name,contact,address) VALUES (?,?,?)')->execute([$c['name'], $c['contact'], $c['address']]);
        jsonResponse(['ok' => true]);
        break;

    case 'delete_customer':
        requireAuth();
        $id = $body['customer_id'] ?? null;
        if ($id) {
            $db->prepare('DELETE FROM customers WHERE customer_id = ?')->execute([$id]);
        }
        jsonResponse(['ok' => true]);
        break;

    case 'add_supplier':
        requireAuth();
        $s = $body;
        $db->prepare('INSERT INTO suppliers (name,contact,address) VALUES (?,?,?)')->execute([$s['name'], $s['contact'], $s['address']]);
        jsonResponse(['ok' => true]);
        break;

    case 'process_sale':
        requireAuth();
        $s = $body;
        // validate
        $medId = $s['medicine_id'];
<<<<<<< HEAD
        $custId = $_SESSION['customer_id'] ?? null;
        if ($_SESSION['role'] === 'admin' && isset($s['customer_id'])) {
            $custId = intval($s['customer_id']);
        }
        $qty = intval($s['qty']);
        $paymentMethod = $s['payment_method'] ?? 'Cash on Delivery';
        $orderStatus = 'Processing';
=======
        $custId = isset($s['customer_id']) ? $s['customer_id'] : ($_SESSION['customer_id'] ?? null);
        $qty = intval($s['qty']);
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
        $med = $db->query('SELECT * FROM medicines WHERE medicine_id = ' . intval($medId))->fetch(PDO::FETCH_ASSOC);
        if (!$med)
            jsonResponse(['ok' => false, 'error' => 'Medicine not found']);
        if ($med['stock'] < $qty)
            jsonResponse(['ok' => false, 'error' => 'Not enough stock']);
        $unit = $med['price'];
        $total = $unit * $qty;
        $date = date('Y-m-d H:i');
<<<<<<< HEAD
        $db->prepare('INSERT INTO transactions (customer_id,medicine_id,qty,unit_price,total,status,date,payment_method,order_status) VALUES (?,?,?,?,?,?,?,?,?)')
            ->execute([$custId, $medId, $qty, $unit, $total, 'Completed', $date, $paymentMethod, $orderStatus]);
=======
        $db->prepare('INSERT INTO transactions (customer_id,medicine_id,qty,unit_price,total,status,date) VALUES (?,?,?,?,?,?,?)')
            ->execute([$custId, $medId, $qty, $unit, $total, 'Completed', $date]);
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
        $txnId = $db->lastInsertId();
        $db->prepare('UPDATE medicines SET stock = stock - ? WHERE medicine_id = ?')->execute([$qty, $medId]);
        jsonResponse(['ok' => true, 'total' => $total, 'txn_id' => $txnId]);
        break;

<<<<<<< HEAD
    case 'restock_medicine':
        requireAuth();
        if (empty($_SESSION['role']) || $_SESSION['role'] !== 'admin')
            jsonResponse(['ok' => false, 'error' => 'Admin required']);
        $medId = intval($body['medicine_id'] ?? 0);
        $qty = intval($body['qty'] ?? 0);
        if (!$medId || $qty <= 0)
            jsonResponse(['ok' => false, 'error' => 'Invalid medicine ID or quantity']);
        $db->prepare('UPDATE medicines SET stock = stock + ? WHERE medicine_id = ?')->execute([$qty, $medId]);
        jsonResponse(['ok' => true]);
        break;

    case 'update_order_status':
        requireAuth();
        if (empty($_SESSION['role']) || $_SESSION['role'] !== 'admin')
            jsonResponse(['ok' => false, 'error' => 'Admin required']);
        $txnId = intval($body['txn_id'] ?? 0);
        $orderStatus = $body['order_status'] ?? '';
        if (!$txnId || !$orderStatus)
            jsonResponse(['ok' => false, 'error' => 'Missing fields']);
        $db->prepare('UPDATE transactions SET order_status = ? WHERE txn_id = ?')->execute([$orderStatus, $txnId]);
        jsonResponse(['ok' => true]);
        break;

=======
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
    case 'get_invoice':
        $id = $_GET['id'] ?? ($body['txn_id'] ?? null);
        if (!$id)
            jsonResponse(['ok' => false, 'error' => 'Missing id']);
        $q = $db->prepare('SELECT t.*, c.name as customer_name, c.contact as customer_contact, c.address as customer_address, m.name as medicine_name, m.category as medicine_category, m.price as medicine_price, s.name as supplier_name FROM transactions t LEFT JOIN customers c ON t.customer_id=c.customer_id LEFT JOIN medicines m ON t.medicine_id=m.medicine_id LEFT JOIN suppliers s ON m.supplier_id=s.supplier_id WHERE t.txn_id = ?');
        $q->execute([$id]);
        $row = $q->fetch(PDO::FETCH_ASSOC);
        if (!$row)
            jsonResponse(['ok' => false, 'error' => 'Not found']);
<<<<<<< HEAD
        
        // Permission check: admin can print everything; normal user can only print their own
        if (isset($_SESSION['role']) && $_SESSION['role'] === 'user') {
            if ($row['customer_id'] != $_SESSION['customer_id']) {
                jsonResponse(['ok' => false, 'error' => 'Permission denied. Only admins can print invoices for other users.']);
            }
        } else if (empty($_SESSION['role'])) {
            jsonResponse(['ok' => false, 'error' => 'Authentication required']);
        }
        
=======
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
        jsonResponse(['ok' => true, 'invoice' => $row]);
        break;

    case 'create_user':
        // only admin can create users
        if (empty($_SESSION['role']) || $_SESSION['role'] !== 'admin')
            jsonResponse(['ok' => false, 'error' => 'Admin required']);
        $u = $body['username'] ?? null;
        $p = $body['password'] ?? null;
        $r = $body['role'] ?? 'user';
        if (!$u || !$p)
            jsonResponse(['ok' => false, 'error' => 'Missing fields']);
        $hash = password_hash($p, PASSWORD_DEFAULT);
        $db->prepare('INSERT INTO users (username,password_hash,role) VALUES (?,?,?)')->execute([$u, $hash, $r]);
        jsonResponse(['ok' => true]);
        break;

    default:
        jsonResponse(['ok' => false, 'error' => 'Unknown action']);
}

?>