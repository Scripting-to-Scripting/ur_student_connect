<?php
/**
 * UR Student Connect - Check Session Endpoint
 * Checks whether an active authenticated session exists,
 * returning the authenticated user profile or false.
 */

header('Content-Type: application/json; charset=UTF-8');

if (session_status() === PHP_SESSION_NONE) {
    if (!is_writable(session_save_path() ?: '/tmp')) {
        session_save_path(sys_get_temp_dir());
    }
    session_start();
}

if (!empty($_SESSION['user_id'])) {
    echo json_encode([
        'success'       => true,
        'authenticated' => true,
        'user'          => [
            'id'        => (int)$_SESSION['user_id'],
            'name'      => $_SESSION['user_name']  ?? '',
            'full_name' => $_SESSION['user_name']  ?? '',
            'email'     => $_SESSION['user_email'] ?? ''
        ]
    ]);
} else {
    echo json_encode([
        'success'       => true,
        'authenticated' => false,
        'user'          => null
    ]);
}
