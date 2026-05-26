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
    return $db;
}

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
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS')
    exit;

?>