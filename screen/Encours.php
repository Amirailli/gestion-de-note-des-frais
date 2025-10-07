<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

// Activer le logging des erreurs
ini_set('display_errors', 1);
error_reporting(E_ALL);
file_put_contents('debug.log', date('Y-m-d H:i:s')." - Requête reçue\n", FILE_APPEND);

include 'contact.php';

// Lire les données brutes
$jsonInput = file_get_contents('php://input');
file_put_contents('debug.log', "Données brutes: ".$jsonInput."\n", FILE_APPEND);

// Décoder le JSON
$data = json_decode($jsonInput, true);

// Vérification des données
if ($data === null || !isset($data['nom_complet'])) {
    http_response_code(400);
    file_put_contents('debug.log', "Données manquantes ou invalides\n", FILE_APPEND);
    echo json_encode([
        "success" => false,
        "message" => "Paramètre 'nom_complet' manquant ou format invalide",
        "received_data" => $jsonInput,
        "decoded_data" => $data
    ]);
    exit;
}

// Requête sécurisée
$nom = $conn->real_escape_string($data['nom_complet']);
$sql = "SELECT id, nom_complet, montant, raison, date_de_bon, explication, purpose, image_path ,direction , nom_restaurant , ville_depart, ville_arrivee , nom_hotel, description  FROM bons WHERE nom_complet = ?";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Erreur de préparation: ".$conn->error
    ]);
    exit;
}

$stmt->bind_param("s", $nom);
$stmt->execute();
$result = $stmt->get_result();

$bons = [];
while ($row = $result->fetch_assoc()) {
    $bons[] = $row;
}

echo json_encode([
    "success" => true,
    "bons" => $bons,
    "debug" => [
        "nom_recherche" => $nom,
        "nombre_resultats" => count($bons)
    ]
]);

$stmt->close();
$conn->close();
?>