<?php
include 'contact.php';

$input = json_decode(file_get_contents("php://input"), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($input['email']) && isset($input['username'])) {
    $email = trim($input['email']);
    $username = trim($input['username']);

    if (empty($username) || empty($email)) {
    echo json_encode(["success" => false, "message" => "champs doivent etre pas vide"]);
    exit;
    }

    $sql = "SELECT id FROM users WHERE email = ? and username= ? ";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ss", $email, $username);
    $stmt->execute();
    $stmt->store_result();

    if ($stmt->num_rows > 0) {
        // Ici tu peux générer un code temporaire ou autoriser à réinitialiser
        echo json_encode(["status" => "success", "message" => "Utilisateur trouvé."]);
    } else {
        echo json_encode(["status" => "error", "message" => "Utilisateur non trouvé."]);
    }

    $stmt->close();
    $conn->close();
}
?>
