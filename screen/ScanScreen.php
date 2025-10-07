<?php 
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer-master/src/Exception.php';
require 'PHPMailer-master/src/PHPMailer.php';
require 'PHPMailer-master/src/SMTP.php';

// Activer les logs
ini_set('display_errors', 1);
error_reporting(E_ALL);
file_put_contents('debug.log', date('Y-m-d H:i:s')." - Requête reçue\n", FILE_APPEND);

include 'contact.php';

try {
    

    $jsonInput = file_get_contents('php://input');
    $data = json_decode($jsonInput, true);
    if (!$data) {
        throw new Exception("Données JSON invalides");
    }

    if (empty($data['nom_complet']) || empty($data['montant']) || empty($data['raison'])  || empty($data['purpose']) || empty($data['explication'])) {
        throw new Exception("Champs obligatoires manquants");
    }

    // Préparation des données
    $nom = $conn->real_escape_string($data['nom_complet']);
    $montant = floatval($data['montant']);
    $raison = $conn->real_escape_string($data['raison']);
    $etat = (!empty($data['photo_pris'])) ? 'justifie' : 'non justifie';
    $date_de_bon = !empty($data['date_depense']) ? $conn->real_escape_string($data['date_depense']) : date('Y-m-d');
    $purpose = $conn->real_escape_string($data['purpose']);
    $nom_restaurant = isset($data['nom_restaurant']) ? $conn->real_escape_string($data['nom_restaurant']) : null;
    $ville_depart = isset($data['depart']) ? $conn->real_escape_string($data['depart']) : null;
    $ville_arrivee = isset($data['arrivee']) ? $conn->real_escape_string($data['arrivee']) : null;
    $nom_hotel = isset($data['nom_hotel']) ? $conn->real_escape_string($data['nom_hotel']) : null;
    $description = isset($data['description']) ? $conn->real_escape_string($data['description']) : null;
    $explication = isset($data['explication']) ? $conn->real_escape_string($data['explication']) : null;
    $image_path = null;

    if (!empty($data['photo'])) {
        $uploadDir = 'uploads/';
        if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);
        $fileName = uniqid('bon_').'.jpg';
        $filePath = $uploadDir.$fileName;
        if (file_put_contents($filePath, base64_decode($data['photo']))) {
            $image_path = $filePath;
        }
    }
    $direction = isset($data['direction']) ? $conn->real_escape_string($data['direction']) : 'non_assigné';
    $email = $data['email'];

    // Insert bons
    $sql = "INSERT INTO bons 
        (nom_complet, montant, raison, etat, nom_restaurant, ville_depart, ville_arrivee, nom_hotel, description, date_de_bon, image_path , explication , purpose, direction, email)
        VALUES (?,? ,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param(
        "sdsssssssssssss", 
        $nom,$montant,$raison,$etat,$nom_restaurant,$ville_depart,$ville_arrivee,$nom_hotel,$description,$date_de_bon,$image_path,$explication,$purpose,$direction,$email
    );
    if (!$stmt->execute()) throw new Exception("Erreur d'exécution: ".$stmt->error);
    $idBon = $stmt->insert_id;

    // Insert encour
    $sqlEncour = "INSERT INTO encour 
        (nom_complet, montant, raison, etat, nom_restaurant, ville_depart, ville_arrivee, nom_hotel, description, date_de_bon, image_path, idbon , explication , purpose, direction, email)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    $stmtEncour = $conn->prepare($sqlEncour);
    $stmtEncour->bind_param(
        "sdsssssssssissss", 
        $nom,$montant,$raison,$etat,$nom_restaurant,$ville_depart,$ville_arrivee,$nom_hotel,$description,$date_de_bon,$image_path,$idBon,$explication,$purpose,$direction,$email
    );
    if (!$stmtEncour->execute()) throw new Exception("Erreur d'exécution encour: ".$stmtEncour->error);
    $stmtEncour->close();

    /** 🔹 Récupérer l'approbateur de la direction **/
    $sqlApp = "SELECT username, email FROM users WHERE role='approbateur' AND direction=?";
    $stmtApp = $conn->prepare($sqlApp);
    $stmtApp->bind_param("s", $direction);
    $stmtApp->execute();
    $resultApp = $stmtApp->get_result();
    if ($row = $resultApp->fetch_assoc()) {
        $approbateurEmail = $row['email'];
        $approbateurName = $row['username'];

        /** 🔹 Envoi de l'email avec PHPMailer **/
        $mail = new PHPMailer(true);
        try {
            $mail->isSMTP();
            $mail->Host       = "smtp.gmail.com"; 
            $mail->SMTPAuth   = true;
            $mail->Username   = "amirabenbellil7@gmail.com"; 
            $mail->Password   = "mdtn mzqa scfv zvcj";     
            $mail->SMTPSecure = "tls"; 
            $mail->Port       = 587;

            $mail->setFrom("amirabenbellil7@gmail.com", "AppCevital");
            $mail->addAddress($approbateurEmail, $approbateurName);

            $mail->isHTML(true);
            $mail->Subject = "Nouveau bon en attente d'approbation";
            $mail->Body    = "<p>Bonjour <b>$approbateurName</b>,</p>
                              <p>Un nouveau bon a été créé par <b>$nom</b>.</p>";

            $mail->send();
        } catch (Exception $e) {
            file_put_contents('debug.log', "Erreur mail: ".$mail->ErrorInfo."\n", FILE_APPEND);
        }
    }

    echo json_encode([
        "success" => true,
        "message" => "Enregistrement réussi"
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
} finally {
    if (isset($stmt)) $stmt->close();
    if (isset($conn)) $conn->close();
}
?>
