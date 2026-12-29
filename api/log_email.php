<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

function respond($ok, $message)
{
    echo json_encode([
        'success' => $ok,
        'message' => $message
    ]);

    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    respond(false, 'Method not allowed.');
}

$data = json_decode(file_get_contents('php://input'), true);

$email = filter_var(
    $data['recipient_email'] ?? '',
    FILTER_VALIDATE_EMAIL
);

$name = trim((string) ($data['recipient_name'] ?? ''));

$subject = trim((string) ($data['subject'] ?? ''));

$sessionId = isset($data['session_id'])
    ? (int) $data['session_id']
    : null;

if (!$email || $subject === '') {
    http_response_code(422);

    respond(false, 'Email atau subject tidak valid.');
}

try {
    $stmt = $pdo->prepare(
        'INSERT INTO email_logs (
            session_id,
            recipient_name,
            recipient_email,
            email_subject,
            status,
            sent_at
        ) VALUES (?, ?, ?, ?, "sent", NOW())'
    );

    $stmt->execute([
        $sessionId ?: null,
        mb_substr($name, 0, 80),
        $email,
        mb_substr($subject, 0, 120)
    ]);

    respond(true, 'Riwayat pengiriman berhasil dicatat.');

} catch (Throwable $e) {
    http_response_code(500);

    respond(false, 'Email terkirim, tetapi riwayat gagal dicatat.');
}
