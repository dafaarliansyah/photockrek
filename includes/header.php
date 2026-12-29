<?php

// Memanggil functions.php sebelum mengeluarkan HTML
require_once __DIR__ . '/functions.php';

// Menambahkan versi otomatis (waktu file terakhir diubah) di belakang
// nama file CSS/JS, supaya browser pengunjung selalu memuat versi terbaru.
if (!function_exists('asset')) {
    function asset($path)
    {
        $file = __DIR__ . '/../' . ltrim($path, '/');

        // Jika file tidak ditemukan (misal link eksternal), pakai apa adanya
        if (!is_file($file)) {
            return $path;
        }

        return $path . '?v=' . filemtime($file);
    }
}

?>

<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#fff8ed">

    <title>
        <?= isset($pageTitle) ? e($pageTitle) . ' — ' : '' ?>PhotoCkrek
    </title>

    <link rel="icon" type="image/png" href="<?= asset('images/favicon.png') ?>">
	<link rel="apple-touch-icon" href="<?= asset('images/favicon.png') ?>">
    
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

    <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Poppins:wght@500;600;700;800&display=swap"
        rel="stylesheet"
    >

    <link rel="stylesheet" href="<?= asset('css/style.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/responsive.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/animations.css') ?>">
    
    
    
    <?php if (!empty($extraCss)): ?>
        <link rel="stylesheet" href="<?= e(asset($extraCss)) ?>">
    <?php endif; ?>

</head>

<body>

    <header class="site-header">

    <a class="brand" href="index.php"><img src="images/Logo.png" alt="Logo PhotoCkrek" class="brand-logo">Photo<span>Ckrek</span></a>

        <button
            class="menu-toggle"
            aria-label="Buka menu"
            aria-expanded="false"
        >
            ☰
        </button>

        <nav class="nav-links">

            <?= nav_link('index.php', 'Beranda') ?>

            <?= nav_link('gallery.php', 'Galeri') ?>

            <?= nav_link('about.php', 'Tentang') ?>

            <a class="btn btn-small btn-dark" href="studio.php">
                Mulai Ckrek!
            </a>

        </nav>

    </header>

    <main>