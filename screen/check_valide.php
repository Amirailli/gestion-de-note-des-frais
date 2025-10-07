<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include 'contact.php';

if (!isset($_GET['id'])) {
    echo json_encode(["error" => "ID manquant"]);
    exit();
}

$id = intval($_GET['id']);

// Vérifier si le bon est déjà validé par un approbateur
$check = $conn->prepare("SELECT idbon FROM bons_valideaprobateur WHERE idbon = ?");
$check->bind_param("i", $id);
$check->execute();
$check->store_result();

echo json_encode(["exists" => $check->num_rows > 0]);

$check->close();
$conn->close();
?>
