<?php
include 'contact.php';

$input = json_decode(file_get_contents("php://input"), true);

if (isset($input['id'])) {
    $id = intval($input['id']);
    $success = true;

    // Vérifier si le bon est déjà validé par un approbateur
    $check = $conn->prepare("SELECT idbon FROM bons_valideaprobateur WHERE idbon = ?");
    $check->bind_param("i", $id);
    $check->execute();
    $check->store_result();

    if ($check->num_rows > 0) {
        // Déjà validé → interdiction de supprimer
        echo json_encode(["success" => false, "message" => "Ce bon a déjà été validé par approbateur et ne peut pas être supprimé."]);
        $check->close();
        $conn->close();
        exit;
    }
    $check->close();

    // Supprimer dans la table encour
    $sql = "DELETE FROM encour WHERE idbon = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    if (!$stmt->execute()) {
        $success = false;
        $error = "Erreur suppression encour: " . $conn->error;
    }
    $stmt->close();

    // Supprimer dans la table bons
    $sql = "DELETE FROM bons WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    if (!$stmt->execute()) {
        $success = false;
        $error = "Erreur suppression bons: " . $conn->error;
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
