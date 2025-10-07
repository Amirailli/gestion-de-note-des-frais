<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer-master/src/Exception.php';
require 'PHPMailer-master/src/PHPMailer.php';
require 'PHPMailer-master/src/SMTP.php';

include 'contact.php';

$input = json_decode(file_get_contents("php://input"), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($input['email'], $input['code'])) {
    $email = trim($input['email']);
    $code = trim($input['code']);
    $password = trim($input['password']);

    $stmt = $conn->prepare("SELECT * FROM email_verification WHERE email = ? AND code = ?");
    $stmt->bind_param("ss", $email, $code);
    $stmt->execute();
    $result = $stmt->get_result();
    $data = $result->fetch_assoc();

    if (!$data) {
        echo json_encode(["status" => "error", "message" => "Code incorrect."]);
        exit;
    }

    if (strtotime($data['expires_at']) < time()) {
        echo json_encode(["status" => "error", "message" => "Code expiré."]);
        exit;
    }

    $username = $data['lastName'] . ' ' . $data['firstName'];
    $role = "non_assigné";
    $direction = "non_assigné";

    $insert = $conn->prepare("INSERT INTO users (username, email, password, role, direction) VALUES (?, ?, ?, ?, ?)");
    $insert->bind_param("sssss", $username, $email, $data['password'], $role, $direction);
    $insert->execute();

    $conn->query("DELETE FROM email_verification WHERE email = '$email'");

    // -------- Envoi mail admin --------
    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = 'amirabenbellil7@gmail.com';
        $mail->Password   = 'mdtn mzqa scfv zvcj';
        $mail->SMTPSecure = 'tls';
        $mail->Port       = 587;

        $mail->setFrom('amirabenbellil7@gmail.com', 'AppCevital');
        $adminEmail = "amirabenbellil7@gmail.com"; // ← admin réel
        $mail->addAddress($adminEmail);

        $mail->isHTML(true);
        $mail->Subject = "Nouveau compte confirmé";
        $mail->Body    = "Un nouvel utilisateur a confirmé son compte.<br><br>
                          Nom : <b>$username</b><br>
                          Email : <b>$email</b><br>
                          Veuillez lui attribuer un rôle et une direction dans le système.";
        $mail->send();
    } catch (Exception $e) {
        // on n'arrête pas le process si le mail admin échoue
    }

    echo json_encode(["status" => "success", "username" => $username ,"password" => $password]);
}
?>
