<?php

// Memulai session jika belum aktif
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Mengamankan output agar mencegah XSS
function e($value): string {
    return htmlspecialchars(
        (string) $value,
        ENT_QUOTES,
        'UTF-8'
    );
}

// Mengambil nama halaman yang sedang dibuka
function current_page(): string {
    return basename($_SERVER['PHP_SELF'] ?? 'index.php');
}

// Membuat link navigasi dan menandai halaman aktif
function nav_link(string $file, string $label): string {
    $active = current_page() === $file ? 'active' : '';

    return '<a class="' . $active . '" href="' . $file . '">'
        . e($label) . '</a>';
}
