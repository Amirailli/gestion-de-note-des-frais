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

// Lire les données brutes (même si on n’utilise plus nom_complet)
$jsonInput = file_get_contents('php://input');
file_put_contents('debug.log', "Données brutes: ".$jsonInput."\n", FILE_APPEND);

// Requête SQL (sans filtre par nom)
$sql = "SELECT id, nom_complet, montant, raison, raison_refus, date_de_bon, etat, date_desicion 
        FROM bons_verifiee 
        WHERE etat='valider'";

$result = $conn->query($sql);

$bons = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $bons[] = $row;
    }
}

echo json_encode([
    "success" => true,
    "bons" => $bons,
    "debug" => [
        "nombre_resultats" => count($bons)
    ]
]);

$conn->close();
?>
