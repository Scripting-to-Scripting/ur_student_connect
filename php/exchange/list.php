<?php
/**
 * UR Student Connect - Exchange Listings List Endpoint
 * Returns all active Exchange listings from the database,
 * joined with the poster's name from the users table.
 *
 * Public endpoint — no authentication required to view listings.
 * GET php/exchange/list.php
 */

header('Content-Type: application/json; charset=UTF-8');

// Only allow GET requests
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method Not Allowed.'
    ]);
    exit;
}

require_once __DIR__ . '/../config/database.php';

try {
    $pdo = getDbConnection();

    // Fetch all active listings, newest first, joined with the poster's name
    $stmt = $pdo->prepare(
        'SELECT
            e.id,
            e.title,
            e.description,
            e.item_needed,
            e.status,
            e.created_at,
            u.full_name AS poster_name
         FROM exchange e
         INNER JOIN users u ON u.id = e.user_id
         WHERE e.status = :status
         ORDER BY e.created_at DESC'
    );
    $stmt->execute([':status' => 'active']);
    $listings = $stmt->fetchAll();

    echo json_encode([
        'success'  => true,
        'count'    => count($listings),
        'listings' => $listings
    ]);

} catch (PDOException $e) {
    error_log('Exchange List Error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success'  => false,
        'message'  => 'Unable to load listings. Please try again later.',
        'listings' => []
    ]);
}
