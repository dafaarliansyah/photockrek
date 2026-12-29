<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function feedbackJsonResponse(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    feedbackJsonResponse(405, [
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);
}

$rawBody = file_get_contents('php://input');
if (!is_string($rawBody) || $rawBody === '') {
    feedbackJsonResponse(400, [
        'success' => false,
        'message' => 'Data feedback tidak ditemukan.'
    ]);
}

$data = json_decode($rawBody, true);
if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
    feedbackJsonResponse(400, [
        'success' => false,
        'message' => 'Format data feedback tidak valid.'
    ]);
}

// Honeypot sederhana untuk mengabaikan bot formulir.
$honeypot = trim((string) ($data['company_website'] ?? ''));
if ($honeypot !== '') {
    // Beri respons sukses agar bot tidak mengetahui bahwa request ditolak.
    feedbackJsonResponse(200, ['success' => true, 'message' => 'Terima kasih.']);
}

$rating = filter_var($data['rating'] ?? null, FILTER_VALIDATE_INT);
if ($rating === false || $rating < 1 || $rating > 5) {
    feedbackJsonResponse(422, [
        'success' => false,
        'message' => 'Penilaian harus berada di antara 1 sampai 5 bintang.'
    ]);
}

$allowedReasons = [
    'Mudah digunakan',
    'Pilihan frame menarik',
    'Hasil foto bagus',
    'Fitur editor menarik',
    'Lainnya',
];

$reason = trim((string) ($data['reason'] ?? ''));
if (!in_array($reason, $allowedReasons, true)) {
    $reason = 'Lainnya';
}

$suggestion = trim((string) ($data['suggestion'] ?? ''));
$suggestionLength = function_exists('mb_strlen')
    ? mb_strlen($suggestion, 'UTF-8')
    : strlen($suggestion);
if ($suggestionLength > 1000) {
    feedbackJsonResponse(422, [
        'success' => false,
        'message' => 'Saran terlalu panjang. Maksimal 1.000 karakter.'
    ]);
}

$marketingConsent = filter_var(
    $data['marketing_consent'] ?? false,
    FILTER_VALIDATE_BOOLEAN
);
$email = trim((string) ($data['email'] ?? ''));

// Email hanya diteruskan ke n8n jika pengguna memberikan persetujuan promosi.
if ($marketingConsent) {
    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        feedbackJsonResponse(422, [
            'success' => false,
            'message' => 'Masukkan alamat email yang valid untuk menyetujui informasi dan promosi.'
        ]);
    }
} else {
    $email = '';
}

$configPath = __DIR__ . '/../config/n8n.php';
if (!is_file($configPath)) {
    feedbackJsonResponse(500, [
        'success' => false,
        'message' => 'Konfigurasi n8n tidak ditemukan di server.'
    ]);
}

$config = require $configPath;
if (!is_array($config)) {
    feedbackJsonResponse(500, [
        'success' => false,
        'message' => 'Konfigurasi n8n tidak valid.'
    ]);
}

$webhookUrl = trim((string) ($config['feedback_webhook_url'] ?? ''));
$webhookToken = trim((string) ($config['feedback_webhook_token'] ?? ''));
$timeout = max(5, min(30, (int) ($config['timeout_seconds'] ?? 15)));

if (
    $webhookUrl === '' ||
    $webhookUrl === 'PASTE_N8N_PRODUCTION_WEBHOOK_URL_HERE' ||
    !filter_var($webhookUrl, FILTER_VALIDATE_URL) ||
    $webhookToken === '' ||
    $webhookToken === 'GANTI_DENGAN_TOKEN_RAHASIA_YANG_SAMA_DI_N8N'
) {
    feedbackJsonResponse(500, [
        'success' => false,
        'message' => 'Webhook n8n belum dikonfigurasi. Silakan hubungi admin.'
    ]);
}

if (!function_exists('curl_init')) {
    feedbackJsonResponse(500, [
        'success' => false,
        'message' => 'Fitur koneksi server belum tersedia. Hubungi admin.'
    ]);
}

try {
    $feedbackId = bin2hex(random_bytes(12));
} catch (Throwable $error) {
    error_log('PhotoCkrek feedback ID error: ' . $error->getMessage());
    feedbackJsonResponse(500, [
        'success' => false,
        'message' => 'Feedback belum dapat diproses. Coba kembali.'
    ]);
}

$now = date(DATE_ATOM);
$ratingLabels = [
    1 => 'Sangat kecewa',
    2 => 'Kurang puas',
    3 => 'Cukup',
    4 => 'Puas',
    5 => 'Sangat puas',
];

$payload = [
    'feedback_id' => $feedbackId,
    'submitted_at' => $now,
    'rating' => (int) $rating,
    'rating_label' => $ratingLabels[(int) $rating],
    'reason' => $reason,
    'suggestion' => $suggestion,
    'marketing_email' => $email,
    'marketing_consent' => $marketingConsent,
    'consented_at' => $marketingConsent ? $now : '',
    'source' => 'editor_download',
];

$jsonPayload = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if (!is_string($jsonPayload)) {
    feedbackJsonResponse(500, [
        'success' => false,
        'message' => 'Data feedback tidak dapat disiapkan.'
    ]);
}

$curl = curl_init($webhookUrl);
curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $jsonPayload,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_TIMEOUT => $timeout,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_SSL_VERIFYHOST => 2,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Accept: application/json',
        'X-PhotoCkrek-Token: ' . $webhookToken,
    ],
]);

$responseBody = curl_exec($curl);
$curlError = curl_error($curl);
$httpStatus = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
curl_close($curl);

if ($responseBody === false || $httpStatus < 200 || $httpStatus >= 300) {
    error_log(
        'PhotoCkrek n8n feedback webhook failed. HTTP=' . $httpStatus .
        '; cURL=' . $curlError .
        '; Response=' . (is_string($responseBody) ? substr($responseBody, 0, 500) : '')
    );

    feedbackJsonResponse(502, [
        'success' => false,
        'message' => 'Feedback belum berhasil dikirim. Periksa koneksi lalu coba kembali.'
    ]);
}

feedbackJsonResponse(200, [
    'success' => true,
    'message' => 'Feedback berhasil dikirim. Terima kasih!',
    'feedback_id' => $feedbackId,
]);
