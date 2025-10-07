<?php
include 'contact.php';

$sql = "SELECT idbon, nom_complet, montant, raison,  date_de_bon, image_path , explication, purpose , direction FROM encour";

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
