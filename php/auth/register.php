<?php
/**
 * UR Student Connect - User Registration Endpoint
 * Validates submitted user information, checks for duplicates,
 * hashes password securely, and stores the user in the database.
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

$fullName = trim($jsonData['full_name'] ?? $_POST['full_name'] ?? '');
$email    = trim($jsonData['email'] ?? $_POST['email'] ?? '');
$password = $jsonData['password'] ?? $_POST['password'] ?? '';
$confirm  = $jsonData['confirm_password'] ?? $_POST['confirm_password'] ?? '';

// 1. Validate that all required fields are present
if (empty($fullName) || empty($email) || empty($password) || empty($confirm)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'All fields (full name, email, password, and confirm password) are required.'
    ]);
    exit;
}

// 2. Validate field lengths and email format
if (mb_strlen($fullName) > 100) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Full name cannot exceed 100 characters.'
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 150) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please enter a valid email address (up to 150 characters).'
    ]);
    exit;
}

if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Password must be at least 6 characters long.'
    ]);
    exit;
}

// 3. Confirm passwords match
if ($password !== $confirm) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Password and confirmation password do not match.'
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    // 4. Check if email already exists using a prepared statement
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $existingUser = $stmt->fetch();

    if ($existingUser) {
        http_response_code(409); // 409 Conflict
        echo json_encode([
            'success' => false,
            'message' => 'An account with this email address already exists. Please log in or use another email.'
        ]);
        exit;
    }

    // 5. Securely hash password using PHP's password_hash()
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    // 6. Insert new user into the database using prepared statement
    $insertStmt = $pdo->prepare('INSERT INTO users (full_name, email, password) VALUES (:full_name, :email, :password)');
    $insertStmt->execute([
        ':full_name' => $fullName,
        ':email'     => $email,
        ':password'  => $passwordHash
    ]);

    http_response_code(201); // 201 Created
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful! You can now log in with your credentials.'
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'A database error occurred while registering. Please try again later.'
    ]);
}
