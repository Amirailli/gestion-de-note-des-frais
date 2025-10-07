<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer-master/src/Exception.php';
require 'PHPMailer-master/src/PHPMailer.php';
require 'PHPMailer-master/src/SMTP.php';

include 'contact.php';

$data = json_decode(file_get_contents("php://input"), true);
$id = $data['id'] ?? null;
$idbon = $data['idbon'] ?? null;
$raison_refus = $data['raison_refus'] ?? '';
$email = $data['email'] ?? null;

if (!$id || !$idbon || empty(trim($raison_refus))) {
    echo json_encode(["status" => "error", "message" => "ID ou raison manquante"]);
    exit();
}

$result = $conn->query("SELECT * FROM bons_valideaprobateur WHERE id = $id");
if ($result->num_rows === 0) {
    echo json_encode(["status" => "error", "message" => "Bon introuvable"]);
    exit();
}

$bon = $result->fetch_assoc();
$nomcomplet=$bon['nom_complet'];

$stmt = $conn->prepare("INSERT INTO bons_verifiee (nom_complet, montant, raison, date_de_bon, etat, raison_refus, date_desicion) VALUES (?, ?, ?, ?, ?, ?, ?)");
$etat = 'refusé';
$date_decision = date('Y-m-d');
$stmt->bind_param(
    "sdsssss",
    $bon['nom_complet'],
    $bon['montant'],
    $bon['raison'],
    $bon['date_de_bon'],
    $etat,
    $raison_refus,
    $date_decision
);

if ($stmt->execute()) {
    // Supprimer de bons et encour en priorité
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
        $mail->Body    = "Bonjour $nomcomplet,<br>Votre demande a été <b>refusée</b> pour la raison suivante : <b>$raison_refus</b>.";

        $mail->send();
        echo json_encode(["status" => "success", "message" => "Bon refusé, archivé et email envoyé"]);
    } catch (Exception $e) {
        // ✅ Même si email échoue, on confirme quand même le refus
        echo json_encode(["status" => "success", "message" => "Bon refusé, archivé mais email non envoyé"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Échec de l'insertion dans bons_verifiee"]);
}

?>
