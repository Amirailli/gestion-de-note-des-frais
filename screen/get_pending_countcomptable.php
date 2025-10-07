<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include 'contact.php';

$sql = "SELECT COUNT(*) as total FROM bons_valideaprobateur";
$result = $conn->query($sql);
$row = $result->fetch_assoc();

echo json_encode(["count" => $row["total"]]);
$conn->close();
