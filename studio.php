<?php

$pageTitle = 'Studio Photobooth';

$extraCss = 'css/studio.css';
$extraJs = 'js/camera.js';

$isRetake = isset($_GET['retake']) && $_GET['retake'] === '1';

require 'includes/header.php';

?>

<!-- STUDIO PHOTOBOOTH -->
<section
    class="studio-wrap container <?= $isRetake ? 'is-retake-mode' : '' ?>"
    data-retake-mode="<?= $isRetake ? '1' : '0' ?>"
>

    <!-- JUDUL STUDIO -->
    <div class="studio-title">

        <?php if ($isRetake): ?>

            <h1>
                Ambil ulang <em>foto pilihanmu.</em>
            </h1>

            <p>
                Ganti foto yang ingin kamu ulang.
                Pengaturan bingkai dan tata letak tetap dipertahankan.
            </p>

        <?php else: ?>

            <h1>
                Siap, atur, <em>ckrek!</em>
            </h1>

            <p>
                Atur gaya fotomu, periksa kamera, dan
                mulai abadikan momen bersama PhotoCkrek.
            </p>

        <?php endif; ?>

    </div>

    <div class="studio-layout">

        <!-- BAGIAN KAMERA -->
        <section class="camera-card">

            <div class="camera-top">

                <span>
                    <i class="live-dot"></i>
                    PRATINJAU KAMERA
                </span>

                <span id="cameraStatus">
                    Kamera belum diaktifkan
                </span>

            </div>

            <!-- CAMERA PREVIEW -->
            <div class="camera-stage">

                <video
                    id="cameraVideo"
                    autoplay
                    playsinline
                    muted
                ></video>

                <div
                    class="camera-placeholder"
                    id="cameraPlaceholder"
                >

                    <b>
                        Momen fotomu dimulai di sini
                    </b>

                    <span>
                        Izinkan akses kamera untuk melihat pratinjau.
                    </span>

                </div>

                <div class="countdown" id="countdown"></div>

                <div class="photo-counter" id="photoCounter"></div>

            </div>

            <!-- TOMBOL KAMERA -->
            <div class="camera-actions">

                <button
                    type="button"
                    class="btn btn-outline"
                    id="startCamera"
                >
                    Aktifkan Kamera
                </button>

                <button
                    type="button"
                    class="btn btn-soft"
                    id="switchCamera"
                    disabled
                >
                    ↻ Ganti Kamera
                </button>

            </div>

            <p class="camera-hint" id="cameraHint">
                Akses kamera hanya akan diminta setelah menekan tombol
                Aktifkan Kamera.
            </p>


            <!-- PROGRES SESI -->
            <div
                class="session-progress"
                <?= $isRetake ? 'style="display: none !important;"' : '' ?>
            >

                <div>
                    <span id="progressLabel">PROGRES SESI</span>
                    <b id="progressText">0 / 4 foto</b>
                </div>

                <div class="progress-track">
                    <i id="progressBar"></i>
                </div>

            </div>


            <!-- TOMBOL MULAI SESI / RETAKE -->
            <button
                type="button"
                class="btn btn-dark btn-full camera-session-button"
                id="startSession"
                disabled
            >
                <?= $isRetake ? 'Ambil Ulang Foto' : 'Mulai Sesi' ?>
            </button>

            <?php if ($isRetake): ?>

                <p class="tiny-note retake-note">
                    Tips: Pastikan pencahayaan dan posisi kamera
                    sudah sesuai sebelum mengambil foto.
                </p>

            <?php else: ?>

                <p class="tiny-note camera-session-note">
                    Siapkan pose terbaikmu! Foto akan diambil
                    secara otomatis sesuai hitung mundur.
                </p>

            <?php endif; ?>

        </section>


        <!-- PANEL PENGATURAN -->
        <aside class="settings-card">

            <?php if ($isRetake): ?>

                <!-- MODE RETAKE -->
                <span class="eyebrow">MODE AMBIL ULANG</span>

                <h2>Ganti foto yuk!</h2>

                <div class="retake-info" id="retakeInfo">

                    <div class="retake-info-icon">📸</div>

                    <div>
                        <strong>Foto yang akan diganti</strong>

                        <p id="retakeTargetText">
                            Menyiapkan foto...
                        </p>
                    </div>

                </div>

            <?php else: ?>

                <!-- MODE STUDIO NORMAL -->
                <span class="eyebrow">SESI FOTOMU</span>

                <h2>Atur sesuai gayamu.</h2>

            <?php endif; ?>


            <!-- JUMLAH FOTO -->
            <div class="setting-field setting-field-photo-count">

                <label for="photoCount">
                    Jumlah Foto
                </label>

                <select id="photoCount">
                    <option value="3">3 Foto</option>
                    <option value="4" selected>4 Foto</option>
                    <option value="6">6 Foto</option>
                </select>

            </div>


            <!-- WAKTU HITUNG MUNDUR -->
            <div class="setting-field setting-field-countdown">

                <label for="countdownTime">
                    Waktu Hitung Mundur
                </label>

                <select id="countdownTime">
                    <option value="3">3 Detik</option>
                    <option value="5" selected>5 Detik</option>
                    <option value="10">10 Detik</option>
                </select>

            </div>


            <!-- TATA LETAK FOTO -->
            <div class="setting-field setting-field-layout">

                <label for="photoLayout">
                    Tata Letak Foto
                </label>

                <select id="photoLayout">
                    <option value="vertical">Strip Vertikal</option>
                    <option value="horizontal">Strip Horizontal</option>
                    <option value="grid">Kotak (Grid)</option>
                </select>

            </div>


            <!-- PILIH BINGKAI -->
            <div class="setting-field setting-field-frame">

                <label for="frameChoice">
                    Pilih Bingkai
                </label>

                <select id="frameChoice">
                    <option value="classic">Classic White</option>
                    <option value="pink">Lovely Pink</option>
                    <option value="retro">Retro Film</option>
                    <option value="y2k">Y2K Style</option>
                    <option value="minimal">Minimalist</option>
                </select>

            </div>


            <?php if ($isRetake): ?>

                <p class="tiny-note settings-retake-note">
                    Pengaturan sesi sebelumnya tetap digunakan.
                    Ubah waktu hitung mundur jika diperlukan.
                </p>

            <?php else: ?>

                <p class="tiny-note settings-note">
                    Pilih jumlah foto, waktu, tata letak,
                    dan bingkai sebelum memulai sesi.
                </p>

            <?php endif; ?>

        </aside>

    </div>

</section>

<?php require 'includes/footer.php'; ?>
