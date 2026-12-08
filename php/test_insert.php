<?php

require_once __DIR__ . '/config/database.php';

try {
    $pdo = getDbConnection();

    $email = "test2@example.com";

    $stmt = $pdo->prepare(
        "SELECT id FROM users WHERE email = :email LIMIT 1"
    );

    $stmt->execute([
        ':email' => $email
    ]);

    echo "SELECT query successful!<br>";

    $passwordHash = password_hash("123456", PASSWORD_DEFAULT);

    $insert = $pdo->prepare(
        "INSERT INTO users (full_name, email, password)
         VALUES (:full_name, :email, :password)"
    );

    $insert->execute([
        ':full_name' => "Test Student",
        ':email' => $email,
        ':password' => $passwordHash
    ]);

    echo "INSERT successful!";

} catch (PDOException $e) {
    echo "DATABASE ERROR: " . $e->getMessage();
}
?>
