<?php

$pageTitle = 'Hasil Foto';
$extraCss = 'css/editor.css';
$extraJs = 'js/result.js';

require 'includes/header.php';

?>

<!-- HALAMAN HASIL FOTO -->
<section class="editor-page container">

    <!-- JUDUL HALAMAN -->
    <div class="editor-heading">
        <h1>
            Lihat hasil <em>ckrek-mu!</em>
        </h1>

        <p>
            Pilih hasil foto favoritmu atau coba ambil foto kembali.
        </p>
    </div>

    <div class="result-layout">

        <!-- PRATINJAU PHOTO STRIP -->
        <div class="result-preview">

            <div class="preview-heading">
                <b>Hasil Photo Strip</b>
                <span>PRATINJAU LANGSUNG</span>
            </div>

            <canvas id="resultCanvas"></canvas>

            <!-- TOMBOL AKSI -->
            <div class="preview-actions">

                <button class="btn btn-outline" id="retakeAll">
                    ↻ Ambil Ulang Semua
                </button>

                <a class="btn btn-dark" href="editor.php">
                    Lanjut ke Editor →
                </a>

            </div>

        </div>

        <!-- DAFTAR HASIL FOTO -->
        <div class="result-photos">

            <h2>
                Hasil Fotomu
                <span id="shotCount"></span>
            </h2>

            <div id="shotList" class="shot-list"></div>

            <p class="tiny-note">
                Tekan tombol "Ambil Ulang" pada foto untuk
                mengganti foto tersebut saja.
            </p>

        </div>

    </div>

</section>

<?php require 'includes/footer.php'; ?>
