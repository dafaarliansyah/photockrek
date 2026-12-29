<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

// =====================================================
// PHOTOCKREK — KIRIM EMAIL MELALUI BREVO
// Batas file foto: 10 MiB (10 x 1024 x 1024 byte)
// Foto JPEG tidak di-resize atau dikompres ulang di PHP.
// =====================================================

function sendJsonResponse(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode(
        $payload,
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );
    exit;
}

function iniSizeToBytes(string $value): int
{
    $value = trim($value);
    if ($value === '') {
        return 0;
    }

    $unit = strtolower(substr($value, -1));
    $number = (float) $value;

    switch ($unit) {
        case 'g':
            $number *= 1024;
            // sengaja lanjut ke perkalian MB dan KB
        case 'm':
            $number *= 1024;
            // sengaja lanjut ke perkalian KB
        case 'k':
            $number *= 1024;
            break;
        default:
            break;
    }

    return (int) $number;
}

// =====================================================
// BATAS UKURAN
// =====================================================

$maxPhotoBytes = 10 * 1024 * 1024;
$postMaxBytes = iniSizeToBytes((string) ini_get('post_max_size'));
$contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);

// Base64 menambah ukuran request sekitar 33%. Untuk foto 10 MiB,
// post_max_size hosting harus lebih besar dari sekitar 13.4 MiB.
if ($postMaxBytes > 0 && $contentLength > $postMaxBytes) {
    sendJsonResponse(413, [
        'success' => false,
        'message' => 'Request melebihi batas post_max_size hosting. Foto 10 MB membutuhkan request Base64 sekitar 13.4 MB atau lebih.'
    ]);
}

// =====================================================
// BACA REQUEST JSON
// =====================================================

$rawBody = file_get_contents('php://input');
if (!is_string($rawBody) || $rawBody === '') {
    sendJsonResponse(400, [
        'success' => false,
        'message' => 'Data tidak diterima server. Periksa batas post_max_size hosting.'
    ]);
}

$data = json_decode($rawBody, true);
if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
    sendJsonResponse(400, [
        'success' => false,
        'message' => 'Data JSON yang dikirim tidak valid.'
    ]);
}

// =====================================================
// BACA KONFIGURASI BREVO
// =====================================================

$configPath = __DIR__ . '/../config/brevo.php';
if (!is_file($configPath)) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'File konfigurasi Brevo tidak ditemukan.'
    ]);
}

$config = require $configPath;
if (!is_array($config)) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Konfigurasi Brevo tidak valid.'
    ]);
}

if (
    empty($config['api_key']) ||
    empty($config['sender_email']) ||
    empty($config['sender_name'])
) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Konfigurasi Brevo belum lengkap.'
    ]);
}

// =====================================================
// AMBIL DAN VALIDASI DATA PENERIMA
// =====================================================

$name = trim((string) ($data['recipient_name'] ?? ''));
$email = trim((string) ($data['recipient_email'] ?? ''));
$subject = trim((string) ($data['subject'] ?? ''));
$message = trim((string) ($data['message'] ?? ''));
$photoDataUrl = (string) ($data['photo_attachment'] ?? '');
$filename = (string) ($data['photo_filename'] ?? 'PhotoCkrek-Memories.jpg');

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendJsonResponse(400, [
        'success' => false,
        'message' => 'Alamat email penerima tidak valid.'
    ]);
}

if ($photoDataUrl === '') {
    sendJsonResponse(400, [
        'success' => false,
        'message' => 'Lampiran foto tidak ditemukan.'
    ]);
}

// Batasi panjang field teks.
$name = function_exists('mb_substr') ? mb_substr($name, 0, 80) : substr($name, 0, 80);
$subject = function_exists('mb_substr') ? mb_substr($subject, 0, 120) : substr($subject, 0, 120);
$message = function_exists('mb_substr') ? mb_substr($message, 0, 500) : substr($message, 0, 500);

// =====================================================
// VALIDASI FORMAT JPEG DATA URL
// =====================================================

$prefix = 'data:image/jpeg;base64,';
if (strpos($photoDataUrl, $prefix) !== 0) {
    sendJsonResponse(400, [
        'success' => false,
        'message' => 'Foto harus dikirim dalam format JPEG.'
    ]);
}

$photoBase64 = substr($photoDataUrl, strlen($prefix));
$photoBase64 = preg_replace('/\s+/', '', $photoBase64);

if ($photoBase64 === '' || !preg_match('/^[A-Za-z0-9+\/]*={0,2}$/', $photoBase64)) {
    sendJsonResponse(400, [
        'success' => false,
        'message' => 'Data Base64 foto tidak valid.'
    ]);
}

// Validasi awal panjang Base64 sebelum decode.
$maxBase64Length = 4 * (int) ceil($maxPhotoBytes / 3);
if (strlen($photoBase64) > $maxBase64Length) {
    sendJsonResponse(413, [
        'success' => false,
        'message' => 'Ukuran foto melebihi batas maksimal 10 MB.'
    ]);
}

// =====================================================
// DECODE DAN VALIDASI ISI FOTO
// =====================================================

$decodedPhoto = base64_decode($photoBase64, true);
if ($decodedPhoto === false) {
    sendJsonResponse(400, [
        'success' => false,
        'message' => 'Data Base64 foto gagal dibaca.'
    ]);
}

$photoSize = strlen($decodedPhoto);
if ($photoSize > $maxPhotoBytes) {
    sendJsonResponse(413, [
        'success' => false,
        'message' => 'Ukuran foto ' . number_format($photoSize / 1048576, 2) . ' MB. Batas maksimal adalah 10 MB.'
    ]);
}

$imageInfo = @getimagesizefromstring($decodedPhoto);
if ($imageInfo === false || ($imageInfo['mime'] ?? '') !== 'image/jpeg') {
    sendJsonResponse(400, [
        'success' => false,
        'message' => 'Lampiran bukan file JPEG yang valid.'
    ]);
}

// Simpan kembali Base64 hasil decode agar payload berisi representasi
// dari byte JPEG yang sama; tidak ada encoding gambar ulang.
$photoBase64 = base64_encode($decodedPhoto);
unset($decodedPhoto, $photoDataUrl, $rawBody, $data);

// =====================================================
// SANITASI NAMA FILE
// =====================================================

$filename = basename($filename);
$filename = preg_replace('/[^A-Za-z0-9._-]/', '-', $filename);
if (!preg_match('/\.jpe?g$/i', $filename)) {
    $filename = 'PhotoCkrek-Memories.jpg';
}

// =====================================================
// SIAPKAN PAYLOAD BREVO
// =====================================================

$payload = [
    'sender' => [
        'name' => $config['sender_name'],
        'email' => $config['sender_email']
    ],
    'to' => [[
        'email' => $email,
        'name' => $name !== '' ? $name : 'Teman'
    ]],
    'templateId' => 1,
    'params' => [
        'recipient_name' => $name !== '' ? $name : 'Teman',
        'message' => $message !== ''
            ? $message
            : 'Ada kenangan spesial yang ingin dibagikan kepadamu!'
    ],
    'attachment' => [[
        'name' => $filename,
        'content' => $photoBase64
    ]]
];

if ($subject !== '') {
    $payload['subject'] = $subject;
}

$jsonPayload = json_encode(
    $payload,
    JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
);

if ($jsonPayload === false) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Gagal memproses data email.'
    ]);
}

// Brevo membatasi total email transaksional hingga 20 MB.
// Kirim lebih awal dengan pesan yang jelas jika JSON request sudah
// mendekati batas tersebut; ukuran akhir email tetap diputuskan Brevo.
if (strlen($jsonPayload) > 19 * 1024 * 1024) {
    sendJsonResponse(413, [
        'success' => false,
        'message' => 'Payload email terlalu besar untuk batas layanan email. Foto tidak diubah; gunakan tautan unduhan untuk file yang lebih besar.'
    ]);
}

// =====================================================
// KIRIM KE BREVO
// =====================================================

if (!function_exists('curl_init')) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Ekstensi cURL PHP belum tersedia.'
    ]);
}

$ch = curl_init('https://api.brevo.com/v3/smtp/email');
if ($ch === false) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Tidak dapat memulai koneksi ke Brevo.'
    ]);
}

curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'accept: application/json',
        'api-key: ' . $config['api_key'],
        'content-type: application/json'
    ],
    CURLOPT_POSTFIELDS => $jsonPayload,
    CURLOPT_CONNECTTIMEOUT => 15,
    CURLOPT_TIMEOUT => 60
]);

$response = curl_exec($ch);
$httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);
curl_close($ch);

if ($response === false) {
    sendJsonResponse(502, [
        'success' => false,
        'message' => 'Gagal menghubungi Brevo: ' . $error
    ]);
}

$brevoResult = json_decode($response, true);

if ($httpCode >= 200 && $httpCode < 300) {
    sendJsonResponse(200, [
        'success' => true,
        'message' => 'Email PhotoCkrek berhasil dikirim.',
        'message_id' => is_array($brevoResult)
            ? ($brevoResult['messageId'] ?? null)
            : null,
        'attachment_size' => round($photoSize / 1048576, 2) . ' MB'
    ]);
}

$errorMessage = is_array($brevoResult)
    ? ($brevoResult['message'] ?? 'Brevo gagal mengirim email.')
    : 'Brevo gagal mengirim email.';

sendJsonResponse(502, [
    'success' => false,
    'message' => $errorMessage,
    'brevo_status' => $httpCode,
    'detail' => $brevoResult
]);

?>
