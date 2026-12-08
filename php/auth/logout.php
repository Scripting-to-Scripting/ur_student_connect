<?php
/**
 * UR Student Connect - User Logout Endpoint
 * Terminates the user's active session, unsets session variables,
 * and clears the session cookie.
 */

header('Content-Type: application/json; charset=UTF-8');

if (session_status() === PHP_SESSION_NONE) {
    if (!is_writable(session_save_path() ?: '/tmp')) {
        session_save_path(sys_get_temp_dir());
    }
    session_start();
}

// 1. Unset all session variables
$_SESSION = [];

// 2. Destroy session cookie if cookies are used for sessions
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params['path'],
        $params['domain'],
        $params['secure'],
        $params['httponly']
    );
}

// 3. Destroy session on the server
session_destroy();

echo json_encode([
    'success' => true,
    'message' => 'You have been logged out successfully.'
]);
