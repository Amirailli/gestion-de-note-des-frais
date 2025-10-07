<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST");
header("Content-Type: application/json; charset=UTF-8");

include 'contact.php';

// Lire le JSON envoyé depuis React Native
$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['direction'])) {
    echo json_encode(["error" => "Paramètre direction manquant"]);
    exit;
}

$direction = $conn->real_escape_string($data['direction']);

// Filtrer par direction
$sql = "SELECT COUNT(*) as total FROM encour WHERE direction = '$direction'";
$result = $conn->query($sql);

if ($result) {
    $row = $result->fetch_assoc();
    echo json_encode(["count" => $row["total"]]);
} else {
    echo json_encode(["error" => "Erreur requête"]);
}

$conn->close();
