<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer-master/src/Exception.php';
require 'PHPMailer-master/src/PHPMailer.php';
require 'PHPMailer-master/src/SMTP.php';

include 'contact.php';

// Récupérer l'ID
$data = json_decode(file_get_contents("php://input"), true);
$id = $data['id'] ?? null;
$nomapprobateur = $data['valide_par'] ?? null;

if (!$id) {
    echo json_encode(["status" => "error", "message" => "ID manquant"]);
    exit();
}

// Récupérer les données du bon
$result = $conn->query("SELECT * FROM bons WHERE id = $id");
if ($result->num_rows === 0) {
    echo json_encode(["status" => "error", "message" => "Bon introuvable"]);
    exit();
}

$bon = $result->fetch_assoc();
$email = $bon['email'];
$nomcomplet = $bon['nom_complet'];

// Insertion
$stmt = $conn->prepare("INSERT INTO bons_valideaprobateur 
    (nom_complet, montant, raison, date_de_bon, etat, image_path, idbon, nomapprobateur, explication, purpose ,email , direction) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param(
    "ssssssisssss",
    $bon['nom_complet'],
    $bon['montant'],
    $bon['raison'],
    $bon['date_de_bon'],
    $bon['etat'],
    $bon['image_path'],
    $bon['id'],
    $nomapprobateur,
    $bon['explication'],
    $bon['purpose'],
    $bon['email'],
    $bon['direction']
);

if ($stmt->execute()) {
    // Supprimer de la table encour
    $conn->query("DELETE FROM encour WHERE idbon = $id");

    try {
        /** ---------------- Envoi au demandeur ---------------- **/
        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = 'amirabenbellil7@gmail.com';
        $mail->Password   = 'mdtn mzqa scfv zvcj'; // mot de passe application
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = 587;

        $mail->CharSet    = 'UTF-8';
        $mail->Encoding   = 'base64';

        $mail->setFrom('amirabenbellil7@gmail.com', 'AppCevital');
        $mail->addAddress($email);

        $mail->isHTML(true);
        $mail->Subject = 'Décision initiale concernant votre demande';
        $mail->Body    = "Bonjour $nomcomplet,<br>Votre demande a été <b>validée</b> à la première étape par <b>$nomapprobateur</b>.";

        $mail->send();

        /** ---------------- Envoi au comptable ---------------- **/
        $sqlComptable = "SELECT username, email FROM users WHERE role = 'comptable' LIMIT 1";
        $resComp = $conn->query($sqlComptable);

        if ($resComp && $rowComp = $resComp->fetch_assoc()) {
            $mail2 = new PHPMailer(true);
            $mail2->isSMTP();
            $mail2->Host       = 'smtp.gmail.com';
            $mail2->SMTPAuth   = true;
            $mail2->Username   = 'amirabenbellil7@gmail.com';
            $mail2->Password   = 'mdtn mzqa scfv zvcj';
            $mail2->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail2->Port       = 587;

            $mail2->CharSet    = 'UTF-8';
            $mail2->Encoding   = 'base64';
            $mail2->setFrom('amirabenbellil7@gmail.com', 'AppCevital');
            $mail2->addAddress($rowComp['email'], $rowComp['username']);

            $mail2->isHTML(true);
            $mail2->Subject = "Nouveau bon validé par $nomapprobateur";
            $mail2->Body    = "<p> Bonjour M. {$rowComp['username']},<br>
                               Un nouveau bon a été créé par <b>$nomcomplet</b> 
                               et validé par <b>$nomapprobateur</b>.</p>";

            $mail2->send();
        }

        echo json_encode(["status" => "success", "message" => "Bon validé, archivé et email envoyé"]);
    } catch (Exception $e) {
        echo json_encode([
            "status" => "success",
            "message" => "Bon validé, archivé mais email non envoyé",
            "error" => $mail->ErrorInfo
        ]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Échec de l'insertion dans bons_valideaprobateur"]);
}
