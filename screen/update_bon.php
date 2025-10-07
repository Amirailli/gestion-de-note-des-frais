<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include 'contact.php';

// Récupérer données
$id = $_POST['id'];
$nom_complet = $_POST['nom_complet'];
$montant = $_POST['montant'];
$explication = $_POST['explication'];
$raison = $_POST['raison'];
$purpose = $_POST['purpose'];
$date_de_bon = $_POST['date_de_bon'];
$direction = $_POST['direction'];
$image_path = null;

// Champs conditionnels (si envoyés)
$depart        = isset($_POST['ville_depart']) ? $_POST['ville_depart'] : null;
$arrivee       = isset($_POST['ville_arrivee']) ? $_POST['ville_arrivee'] : null;
$nom_restaurant= isset($_POST['nom_restaurant']) ? $_POST['nom_restaurant'] : null;
$nom_hotel     = isset($_POST['nom_hotel']) ? $_POST['nom_hotel'] : null;
$description   = isset($_POST['description']) ? $_POST['description'] : null;

// Vérifier si une image est envoyée
if (isset($_FILES['image']) && $_FILES['image']['error'] == 0) {
    $targetDir = "uploads/";
    if (!file_exists($targetDir)) {
        mkdir($targetDir, 0777, true);
    }

    $fileName = time() . "_" . basename($_FILES['image']['name']);
    $targetFile = $targetDir . $fileName;

    if (move_uploaded_file($_FILES['image']['tmp_name'], $targetFile)) {
        $image_path = $targetFile;
    }
}

// Si pas de nouvelle image → garder l’ancienne
if (!$image_path && isset($_POST['image_path'])) {
    $image_path = $_POST['image_path'];
}

// -------- Mise à jour table bons --------
$sql1 = "UPDATE bons 
         SET nom_complet=?, montant=?, explication=?, raison=?, purpose=?, date_de_bon=?, direction=?,  image_path=? ,
         ville_depart=?, ville_arrivee=?, nom_restaurant=?, nom_hotel=?, description=?
         WHERE id=?";
$stmt1 = $conn->prepare($sql1);
$stmt1->bind_param(
    "sdsssssssssssi",
    $nom_complet, $montant, $explication, $raison, $purpose, 
    $date_de_bon, $direction, $image_path,
    $depart, $arrivee, $nom_restaurant, $nom_hotel, $description,
    $id
);
$ok1 = $stmt1->execute();
$stmt1->close();

// -------- Mise à jour table encour --------
$sql2 = "UPDATE encour 
         SET nom_complet=?, montant=?, explication=?, raison=?, purpose=?, date_de_bon=?, direction=?, image_path=?, 
             ville_depart=?, ville_arrivee=?, nom_restaurant=?, nom_hotel=?, description=? 
         WHERE idbon=?";
$stmt2 = $conn->prepare($sql2);
$stmt2->bind_param(
    "sdsssssssssssi",
    $nom_complet, $montant, $explication, $raison, $purpose, 
    $date_de_bon, $direction, $image_path,
    $depart, $arrivee, $nom_restaurant, $nom_hotel, $description,
    $id
);
$ok2 = $stmt2->execute();
$stmt2->close();

if ($ok1 && $ok2) {
    echo json_encode(["success" => true, "message" => "Bon mis à jour avec succès"]);
} else {
    echo json_encode(["success" => false, "message" => "Erreur lors de la mise à jour"]);
}

$conn->close();
?>
