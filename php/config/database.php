<?php
/**
 * UR Student Connect - Database Configuration
 * Centralized PDO connection module for MySQL / MariaDB
 */

// Database connection parameters
// Defaults suitable for standard local setups (XAMPP / LAMP / MariaDB)
// Environment variables can override these if specified
define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
define('DB_PORT', getenv('DB_PORT') ?: '3306');
define('DB_NAME', getenv('DB_NAME') ?: 'ur_student_connect');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', '123');
define('DB_CHARSET', 'utf8mb4');
define('DB_SOCKET', getenv('DB_SOCKET') ?: null);

/**
 * Creates and returns a PDO database connection instance.
 *
 * @return PDO Active PDO database connection
 * @throws PDOException When connection cannot be established
 */
function getDbConnection(): PDO {
    static $pdo = null;

    if ($pdo === null) {
        if (DB_SOCKET) {
            $dsn = sprintf(
                'mysql:unix_socket=%s;dbname=%s;charset=%s',
                DB_SOCKET,
                DB_NAME,
                DB_CHARSET
            );
        } else {
            $dsn = sprintf(
                'mysql:host=%s;port=%s;dbname=%s;charset=%s',
                DB_HOST,
                DB_PORT,
                DB_NAME,
                DB_CHARSET
            );
        }

        $options = [
            // Throw exceptions on SQL errors for reliable error handling
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            // Fetch records as associative arrays by default
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            // Ensure genuine prepared statements are executed
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            // Log internal error for debugging (without leaking credentials to end-users)
            error_log('Database Connection Error: ' . $e->getMessage());
            throw new PDOException('Database connection failed. Please ensure the database server is running.');
        }
    }

    return $pdo;
}
