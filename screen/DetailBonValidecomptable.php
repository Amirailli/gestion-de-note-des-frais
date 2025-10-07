<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer-master/src/Exception.php';
require 'PHPMailer-master/src/PHPMailer.php';
require 'PHPMailer-master/src/SMTP.php';

// Connexion à la base de données
include 'contact.php';

// Récupérer l'ID
$data = json_decode(file_get_contents("php://input"), true);
$id = $data['id'] ?? null;
$idbon = $data['idbon'] ?? null;
$email = $data['email'] ?? null;

if (!$id || !$idbon ) {
    echo json_encode(["status" => "error", "message" => "ID manquant"]);
    exit();
}

// Récupérer les données du bon
$result = $conn->query("SELECT * FROM bons_valideaprobateur WHERE id = $id");
if ($result->num_rows === 0) {
    echo json_encode(["status" => "error", "message" => "Bon introuvable"]);
    exit();
}

$bon = $result->fetch_assoc();
$nomcomplet= $bon['nom_complet'];
// Insérer dans bons_refuses
$stmt = $conn->prepare("INSERT INTO bons_verifiee (nom_complet, montant, raison, date_de_bon, etat, date_desicion ) VALUES (?, ?, ?, ?, ?, ?)");
$etat = 'valider';
$date_decision = date('Y-m-d');
$stmt->bind_param(
    "ssssss",
    $bon['nom_complet'],
    $bon['montant'],
    $bon['raison'],
    $bon['date_de_bon'],
    $etat,
    $date_decision
);

if ($stmt->execute()) {
  
   $conn->query("DELETE FROM bons_valideaprobateur WHERE id = $id");
   $conn->query("DELETE FROM bons WHERE id = $idbon");

    // Ensuite, essayer d’envoyer l’email (mais pas bloquant)
    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = 'amirabenbellil7@gmail.com';
        $mail->Password   = 'mdtn mzqa scfv zvcj'; // mot de passe d’application Gmail
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS; // plus sûr que 'tls'
        $mail->Port       = 587;

        $mail->setFrom('amirabenbellil7@gmail.com', 'AppCevital');
        $mail->addAddress($email);
        $mail->isHTML(true);
        $mail->Subject = 'Decision sur votre demande';
        $mail->Body    = "Bonjour $nomcomplet,<br>Votre demande a été traitée et validée. Vous recevrez votre argent sur votre compte dans quelques jours.";

        $mail->send();
        echo json_encode(["status" => "success", "message" => "Bon validée et archivé avec succès"]);
    } catch (Exception $e) {
        // ✅ Même si email échoue, on confirme quand même le refus
        echo json_encode(["status" => "success", "message" => "Bon validée et archivé avec succès"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Échec de l'insertion dans bons_verifiee"]);
}


