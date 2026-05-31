<?php
// Simple SQLite connection helper
function getDb()
{
    static $db = null;
    if ($db)
        return $db;
    // If mysql_config.php exists and looks configured, prefer MySQL
    $mysqlCfg = __DIR__ . '/mysql_config.php';
    if (file_exists($mysqlCfg)) {
        $cfg = include $mysqlCfg;
        if (!empty($cfg['db']) && isset($cfg['user'])) {
            $host = $cfg['host'] ?? '127.0.0.1';
            $port = $cfg['port'] ?? 3306;
            $user = $cfg['user'];
            $pass = $cfg['pass'] ?? '';
            $dbname = $cfg['db'];
            try {
                $dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4";
                $db = new PDO($dsn, $user, $pass, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
                return $db;
            } catch (Exception $e) {
                // fallback to SQLite on failure
            }
        }
    }

    // Fallback: SQLite file-based DB
    $dir = __DIR__ . '/../data';
    if (!is_dir($dir))
        mkdir($dir, 0755, true);
    $path = $dir . '/pharmacy.db';
    $db = new PDO('sqlite:' . $path);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
<<<<<<< HEAD
    runDbMigrations($db);
    return $db;
}

function runDbMigrations($db)
{
    $driver = $db->getAttribute(PDO::ATTR_DRIVER_NAME);
    if ($driver === 'mysql') {
        // Check image column in medicines
        $hasImage = $db->query("SHOW COLUMNS FROM medicines LIKE 'image'")->fetch(PDO::FETCH_ASSOC);
        if (!$hasImage) {
            $db->exec('ALTER TABLE medicines ADD COLUMN image VARCHAR(255) NULL');
        }
        // Check payment_method column in transactions
        $hasPayMethod = $db->query("SHOW COLUMNS FROM transactions LIKE 'payment_method'")->fetch(PDO::FETCH_ASSOC);
        if (!$hasPayMethod) {
            $db->exec('ALTER TABLE transactions ADD COLUMN payment_method VARCHAR(100) NULL');
        }
        // Check order_status column in transactions
        $hasOrderStatus = $db->query("SHOW COLUMNS FROM transactions LIKE 'order_status'")->fetch(PDO::FETCH_ASSOC);
        if (!$hasOrderStatus) {
            $db->exec('ALTER TABLE transactions ADD COLUMN order_status VARCHAR(100) NULL');
        }
    } else { // sqlite
        // Check image column in medicines
        $columns = $db->query("PRAGMA table_info(medicines)")->fetchAll(PDO::FETCH_ASSOC);
        $hasImage = false;
        foreach ($columns as $col) {
            if ($col['name'] === 'image') {
                $hasImage = true;
                break;
            }
        }
        if (!$hasImage) {
            $db->exec('ALTER TABLE medicines ADD COLUMN image TEXT');
        }

        // Check columns in transactions
        $columns = $db->query("PRAGMA table_info(transactions)")->fetchAll(PDO::FETCH_ASSOC);
        $hasPayMethod = false;
        $hasOrderStatus = false;
        foreach ($columns as $col) {
            if ($col['name'] === 'payment_method') {
                $hasPayMethod = true;
            }
            if ($col['name'] === 'order_status') {
                $hasOrderStatus = true;
            }
        }
        if (!$hasPayMethod) {
            $db->exec('ALTER TABLE transactions ADD COLUMN payment_method TEXT');
        }
        if (!$hasOrderStatus) {
            $db->exec('ALTER TABLE transactions ADD COLUMN order_status TEXT');
        }
    }

    // Seed image paths if empty or null
    $images = [
        1 => 'Biogesic.webp',
        2 => 'Amoxicillin.jpeg',
        3 => 'KremilS.webp',
        4 => 'Claritin.avif',
        5 => 'Tamiflu.webp',
        6 => 'Centrum.jpg',
        7 => 'Mefenamic.webp',
        8 => 'Losartan.webp',
        9 => 'VitamenC.jpg',
        10 => 'Cetirizine.jpg'
    ];
    foreach ($images as $id => $img) {
        $stmt = $db->prepare('UPDATE medicines SET image = ? WHERE medicine_id = ? AND (image IS NULL OR image = "")');
        $stmt->execute([$img, $id]);
    }

    // Seed order_status and payment_method for historical transactions
    $db->exec("UPDATE transactions SET order_status = 'Received' WHERE txn_id IN (1, 2, 5, 7, 9) AND (order_status IS NULL OR order_status = '')");
    $db->exec("UPDATE transactions SET order_status = 'In Delivery' WHERE txn_id = 3 AND (order_status IS NULL OR order_status = '')");
    $db->exec("UPDATE transactions SET order_status = 'Processing' WHERE txn_id IN (4, 6, 10) AND (order_status IS NULL OR order_status = '')");
    $db->exec("UPDATE transactions SET order_status = 'Cancelled' WHERE txn_id = 8 AND (order_status IS NULL OR order_status = '')");
    $db->exec("UPDATE transactions SET payment_method = 'Cash on Delivery' WHERE payment_method IS NULL OR payment_method = ''");
}

=======
    return $db;
}

>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
function jsonResponse($data)
{
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

// Allow CORS for local development
// Start session for authentication
if (session_status() === PHP_SESSION_NONE)
    session_start();

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
<<<<<<< HEAD
if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS')
=======
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS')
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
    exit;

?>