<?php
/**
 * UR Student Connect - Exchange Table Setup Script
 * Run this ONCE through your web server to create the exchange table.
 * URL: http://localhost/your-project/php/exchange/setup_table.php
 *
 * DELETE or move this file after running it successfully.
 */

// Only allow running from localhost for safety
$remoteIp = $_SERVER['REMOTE_ADDR'] ?? '';
if (!in_array($remoteIp, ['127.0.0.1', '::1', ''])) {
    http_response_code(403);
    echo 'Forbidden: This setup script can only be run from localhost.';
    exit;
}

require_once __DIR__ . '/../config/database.php';

header('Content-Type: text/plain; charset=UTF-8');

try {
    $pdo = getDbConnection();
    echo "✓ Database connection successful.\n\n";

    // Show current tables
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    echo "Current tables: " . implode(', ', $tables) . "\n\n";

    // Create exchange table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS exchange (
          id          INT           AUTO_INCREMENT PRIMARY KEY,
          user_id     INT           NOT NULL,
          title       VARCHAR(200)  NOT NULL,
          description TEXT          NOT NULL,
          item_needed VARCHAR(200)  NOT NULL,
          status      VARCHAR(20)   NOT NULL DEFAULT 'active',
          created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT fk_exchange_user
            FOREIGN KEY (user_id) REFERENCES users (id)
            ON UPDATE CASCADE
            ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    echo "✓ exchange table created (or already existed).\n\n";

    // Confirm the table now exists
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    echo "Tables after setup: " . implode(', ', $tables) . "\n\n";

    // Confirm the foreign key constraint exists
    $fkCheck = $pdo->query("
        SELECT CONSTRAINT_NAME, TABLE_NAME, REFERENCED_TABLE_NAME
        FROM information_schema.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'exchange'
          AND REFERENCED_TABLE_NAME = 'users'
    ")->fetchAll();

    if (!empty($fkCheck)) {
        echo "✓ Foreign key confirmed: exchange.user_id → users.id\n\n";
    } else {
        echo "⚠ Foreign key not found — check your MySQL version supports FK constraints.\n\n";
    }

    // Describe the table
    echo "exchange table structure:\n";
    $cols = $pdo->query("DESCRIBE exchange")->fetchAll();
    foreach ($cols as $col) {
        echo sprintf("  %-15s %-20s %s\n",
            $col['Field'], $col['Type'],
            ($col['Key'] ? '[' . $col['Key'] . ']' : '') .
            ($col['Extra'] ? ' ' . $col['Extra'] : '')
        );
    }

    echo "\n✓ Setup complete. You can now DELETE this file.\n";

} catch (PDOException $e) {
    echo "✗ Error: " . $e->getMessage() . "\n";
}
