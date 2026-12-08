<?php
/**
 * UR Student Connect - User Login Endpoint
 * Verifies submitted user credentials against the database,
 * verifies password hash, and starts an authenticated session.
 */

header('Content-Type: application/json; charset=UTF-8');

// Only allow HTTP POST requests
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method Not Allowed. Please send a POST request.'
    ]);
    exit;
}

require_once __DIR__ . '/../config/database.php';

// Support both JSON payload (fetch API) and standard form data submissions ($_POST)
$rawInput = file_get_contents('php://input');
$jsonData = !empty($rawInput) ? json_decode($rawInput, true) : null;

$email    = trim($jsonData['email'] ?? $_POST['email'] ?? '');
$password = $jsonData['password'] ?? $_POST['password'] ?? '';

// 1. Validate that email and password are provided
if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please provide both your email address and password.'
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    // 2. Fetch user record by email using prepared statement
    $stmt = $pdo->prepare('SELECT id, full_name, email, password FROM users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    // 3. Verify user existence and password hash using password_verify()
    // Using a uniform error message prevents email enumeration
    if (!$user || !password_verify($password, $user['password'])) {
        http_response_code(401); // Unauthorized
        echo json_encode([
            'success' => false,
            'message' => 'Invalid email or password. Please check your credentials.'
        ]);
        exit;
    }

    // 4. Initialize PHP session upon successful authentication
    if (session_status() === PHP_SESSION_NONE) {
        if (!is_writable(session_save_path() ?: '/tmp')) {
            session_save_path(sys_get_temp_dir());
        }
        session_start();
    }

    // Regenerate session ID to mitigate session fixation attacks
    session_regenerate_id(true);

    // 5. Store authenticated user identity in session
    $_SESSION['user_id']    = (int)$user['id'];
    $_SESSION['user_name']  = $user['full_name'];
    $_SESSION['user_email'] = $user['email'];

    // 6. Return successful response
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Login successful! Welcome back.',
        'user'    => [
            'id'        => (int)$user['id'],
            'full_name' => $user['full_name'],
            'email'     => $user['email']
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'A database error occurred during login. Please try again later.'
    ]);
}
