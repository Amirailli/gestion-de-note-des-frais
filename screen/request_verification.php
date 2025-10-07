<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer-master/src/Exception.php';
require 'PHPMailer-master/src/PHPMailer.php';
require 'PHPMailer-master/src/SMTP.php';

include 'contact.php';

$input = json_decode(file_get_contents("php://input"), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($input['email'], $input['firstName'], $input['lastName'], $input['password'])) {
    $email = trim($input['email']);
    $firstName = trim($input['firstName']);
    $lastName = trim($input['lastName']);
    $password = $input['password'];
    $code = rand(100000, 999999);
    $expires_at = date('Y-m-d H:i:s', strtotime('+5 minutes'));

    // Vérifie si déjà dans users
    $check = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $check->bind_param("s", $email);
    $check->execute();
    $check->store_result();
    if ($check->num_rows > 0) {
        echo json_encode(["status" => "error", "message" => "Email déjà utilisé."]);
        exit;
    }

    // Supprime ancienne tentative
    $conn->query("DELETE FROM email_verification WHERE email = '$email'");
    
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
    // Insère dans email_verification
    $stmt = $conn->prepare("INSERT INTO email_verification (email, firstName, lastName, password, code, expires_at) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssss", $email, $firstName, $lastName, $hashedPassword, $code, $expires_at);
    $stmt->execute();

    // Envoie email avec le code
    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = 'amirabenbellil7@gmail.com';
        $mail->Password   = 'mdtn mzqa scfv zvcj'; // mot de passe d'application Gmail
        $mail->SMTPSecure = 'tls';
        $mail->Port       = 587;

        $mail->setFrom('amirabenbellil7@gmail.com', 'AppCevital');
        $mail->addAddress($email);
        $mail->isHTML(true);
        $mail->Subject = 'Code de vérification';
        $mail->Body    = "Bonjour M.$lastName $firstName,<br>Voici votre code de vérification : <b>$code</b><br><br>Ce code expire dans 5 minutes.";

        $mail->send();
        echo json_encode(["status" => "pending","password"=>$password, "message" => "Code envoyé à votre email."]);
    } catch (Exception $e) {
        echo json_encode(["status" => "error", "message" => "Erreur mail : {$mail->ErrorInfo}"]);
    }
}
?>
