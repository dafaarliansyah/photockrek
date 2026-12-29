<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

function respond($ok, $message, $extra = [])
{
    echo json_encode(
        array_merge(
            [
                'success' => $ok,
                'message' => $message
            ],
            $extra
        )
    );

    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    respond(false, 'Method not allowed.');
}

$data = json_decode(file_get_contents('php://input'), true);

if (!is_array($data)) {
    http_response_code(400);

    respond(false, 'Data tidak valid.');
}

$frame = substr((string) ($data['frame'] ?? 'classic'), 0, 30);

$layout = substr((string) ($data['layout'] ?? 'vertical'), 0, 30);

$count = (int) ($data['photo_count'] ?? 0);

if (
    !in_array($frame, ['classic', 'pink', 'retro', 'y2k', 'minimal'], true) ||
    !in_array($layout, ['vertical', 'horizontal', 'grid'], true) ||
    $count < 1 ||
    $count > 6
) {
    http_response_code(422);

    respond(false, 'Pengaturan sesi tidak valid.');
}

try {
    $stmt = $pdo->prepare(
        'INSERT INTO photobooth_sessions (
            frame_name,
            layout_name,
            photo_count,
            created_at
        ) VALUES (?, ?, ?, NOW())'
    );

    $stmt->execute([
        $frame,
        $layout,
        $count
    ]);

    respond(
        true,
        'Sesi berhasil dicatat.',
        [
            'session_id' => (int) $pdo->lastInsertId()
        ]
    );

} catch (Throwable $e) {
    http_response_code(500);

    respond(
        false,
        'Gagal menyimpan sesi. Periksa database.'
    );
}
