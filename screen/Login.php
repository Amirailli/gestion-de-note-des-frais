<?php
include 'contact.php';

$input = json_decode(file_get_contents("php://input"), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($input['email'] ?? '');
    $password = trim($input['password'] ?? '');
    
    if (empty($email) || empty($password)) {
        echo json_encode(["status" => "error", "message" => "Tous les champs sont obligatoires"]);
        exit;
    }

    // 🔎 Vérifier par email
    $sql = "SELECT id, username, role, direction, email, password FROM users WHERE email = ?";
    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        echo json_encode(["status" => "error", "message" => "Erreur base de données"]);
        exit;
    }

    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $user = $result->fetch_assoc();

        if (password_verify($password, $user['password'])) {
            // ✂️ Séparer username (ex: "Benali Amira")
            $parts = explode(" ", $user['username'], 2);
            $lastName = $parts[0] ?? "";
            $firstName = $parts[1] ?? "";

            echo json_encode([
                "status"    => "success",
                "username"  => $user['username'],
                "firstName" => $firstName,
                "lastName"  => $lastName,
                "role"      => $user['role'],
                "userId"    => $user['id'],
                "direction" => $user['direction'],
                "email"     => $user['email']
            ]);
        } else {
            echo json_encode(["status" => "error", "message" => "Mot de passe incorrect"]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Utilisateur introuvable"]);
    }

    $stmt->close();
    $conn->close();
    exit;
}
?>
