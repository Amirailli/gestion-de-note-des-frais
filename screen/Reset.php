<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

ini_set('display_errors', 1);
error_reporting(E_ALL);

include 'contact.php';

// Log pour debug
file_put_contents('reset_password.log', date('Y-m-d H:i:s') . " - Requête reçue\n", FILE_APPEND);

try {

    // Lire les données JSON
    $jsonInput = file_get_contents('php://input');
    file_put_contents('reset_password.log', "Données reçues : $jsonInput\n", FILE_APPEND);

    $data = json_decode($jsonInput, true);

    if (!$data || !isset($data['username'], $data['new_password'])) {
        http_response_code(400);
        throw new Exception("Champs manquants");
    }

    $username = $conn->real_escape_string(trim($data['username']));
    $newPassword = $conn->real_escape_string(trim($data['new_password']));

    $hashedPassword = password_hash($newPassword, PASSWORD_BCRYPT);
    // Mettre à jour le mot de passe
    $stmt = $conn->prepare("UPDATE users SET password = ? WHERE username = ?");
    if (!$stmt) {
        throw new Exception("Erreur prepare : " . $conn->error);
    }

    $stmt->bind_param("ss", $hashedPassword, $username);
    if (!$stmt->execute()) {
        throw new Exception("Erreur execute : " . $stmt->error);
    }

    if ($stmt->affected_rows === 0) {
        echo json_encode([
            "status" => "error",
            "message" => "Aucun utilisateur trouvé avec ce nom."
        ]);
    } else {
        // Récupérer le rôle de l'utilisateur
        $stmtRole = $conn->prepare("SELECT role , direction FROM users WHERE username = ?");
        $stmtRole->bind_param("s", $username);
        $stmtRole->execute();
        $result = $stmtRole->get_result();
        $roleData = $result->fetch_assoc();
        $role = $roleData['role'] ?? null;
        $direction = $roleData['direction'] ?? null;
        $stmtRole->close();

        echo json_encode([
            "status" => "success",
            "message" => "Mot de passe mis à jour avec succès",
            "username" => $username,
            "role" => $role,
            "direction" => $direction
        ]);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage(),
        "debug" => [
            "input" => $jsonInput ?? null,
            "data" => $data ?? null
        ]
    ]);
} finally {
    if (isset($stmt)) $stmt->close();
    if (isset($conn)) $conn->close();
}
?>
