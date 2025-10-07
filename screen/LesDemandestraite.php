<?php
include 'contact.php';

$sql = "SELECT id, nom_complet, montant, raison,  date_de_bon, image_path , idbon , explication, purpose, nomapprobateur ,email , direction FROM bons_valideaprobateur";

$result = $conn->query($sql);
$bons = [];

if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $bons[] = $row;
    }
}

echo json_encode($bons);
$conn->close();
?>
