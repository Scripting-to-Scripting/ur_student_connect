<?php
/**
 * UR Student Connect - Exchange Listing Create Endpoint
 * Creates a new Exchange listing for the currently authenticated student.
 * The user's identity is always taken from the PHP session — never from the request body.
 */

header('Content-Type: application/json; charset=UTF-8');

// ── 1. Start / resume the session using the same pattern as the rest of the project ──
if (session_status() === PHP_SESSION_NONE) {
    if (!is_writable(session_save_path() ?: '/tmp')) {
        session_save_path(sys_get_temp_dir());
    }
    session_start();
}

// ── 2. Require authentication ─────────────────────────────────────────────────────────
if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Authentication required. Please log in before creating a listing.'
    ]);
    exit;
}

// ── 3. Only allow POST ────────────────────────────────────────────────────────────────
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method Not Allowed. Please send a POST request.'
    ]);
    exit;
}

// ── 4. Load the existing database connection ──────────────────────────────────────────
require_once __DIR__ . '/../config/database.php';

// ── 5. Parse input — support both JSON body (fetch API) and form-encoded data ─────────
$rawInput = file_get_contents('php://input');
$jsonData = !empty($rawInput) ? json_decode($rawInput, true) : null;

$title       = trim($jsonData['title']       ?? $_POST['title']       ?? '');
$description = trim($jsonData['description'] ?? $_POST['description'] ?? '');
$itemNeeded  = trim($jsonData['item_needed'] ?? $_POST['item_needed'] ?? '');

// ── 6. Validate required fields ───────────────────────────────────────────────────────
if (empty($title) || empty($description) || empty($itemNeeded)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Required fields are missing. Please provide title, description, and item_needed.'
    ]);
    exit;
}

if (mb_strlen($title) > 200) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Title cannot exceed 200 characters.'
    ]);
    exit;
}

if (mb_strlen($itemNeeded) > 200) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Item needed cannot exceed 200 characters.'
    ]);
    exit;
}

// ── 7. Get authenticated user ID from session — NEVER from the request ────────────────
$authenticatedUserId = (int)$_SESSION['user_id'];

// ── 8. Insert into the exchange table ────────────────────────────────────────────────
try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare(
        'INSERT INTO exchange (user_id, title, description, item_needed, status)
         VALUES (:user_id, :title, :description, :item_needed, :status)'
    );

    $stmt->execute([
        ':user_id'     => $authenticatedUserId,
        ':title'       => $title,
        ':description' => $description,
        ':item_needed' => $itemNeeded,
        ':status'      => 'active'
    ]);

    $newListingId = (int)$pdo->lastInsertId();

    http_response_code(201);
    echo json_encode([
        'success'    => true,
        'message'    => 'Exchange listing created successfully.',
        'listing_id' => $newListingId
    ]);
} catch (PDOException $e) {
    error_log('Exchange Create Error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'A database error occurred while saving your listing. Please try again later.'
    ]);
}
