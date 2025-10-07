<?php
include 'contact.php';

$input = json_decode(file_get_contents("php://input"), true);

if (isset($input['id'])) {
    $id = intval($input['id']);
    $success = true;

    // Supprimer dans la table bons_verifiee
    $sql = "DELETE FROM bons_verifiee WHERE id = ?";
    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        echo json_encode(["success" => false, "message" => "Erreur préparation requête: " . $conn->error]);
        exit;
    }

    $stmt->bind_param("i", $id);

    if (!$stmt->execute()) {
        $success = false;
        $error = "Erreur suppression: " . $stmt->error;
    }

    $stmt->close();

    if ($success) {
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["success" => false, "message" => $error]);
    }

} else {
    echo json_encode(["success" => false, "message" => "ID manquant"]);
}

$conn->close();
?>
