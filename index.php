<?php
$pageTitle = 'Momen Kecil, Kenangan Besar';
require 'includes/header.php';
?>

<!-- HERO SECTION -->
<section class="hero container">

    <div class="hero-copy">
        <h1>
            Momen kecil,<br>
            <em>kenangan besar.</em>
        </h1>

        <p>
            Photobooth digital untuk mengabadikan setiap momen.
            Tangkap ekspresi lucu, manis, dan berkesan bersama PhotoCkrek.
        </p>

        <div class="hero-actions">
            <a class="btn btn-dark" href="studio.php">
                Mulai Ckrek!
            </a>

            <a class="text-link" href="gallery.php">
                Lihat Pilihan Bingkai <span>→</span>
            </a>
        </div>
    </div>

    <div class="hero-art">

    <div class="sparkle s1">✦</div>
    <div class="sparkle s2">✦</div>

    <div class="sample-strip strip-pink tilt-left">
        <div class="sample-photo">☺</div>
        <div class="sample-photo">✿</div>
        <div class="sample-photo">♡</div>

        <div class="strip-label">PHOTOCKREK</div>
        <div class="strip-caption">little moments, big love</div>
    </div>

    <div class="sample-strip strip-retro tilt-right">
        <div class="sample-photo">♡</div>
        <div class="sample-photo">☺</div>

        <div class="strip-label">PHOTOCKREK</div>
        <div class="strip-caption">a moment to remember</div>
    </div>

    <div class="sticker sticker-heart">♡</div>
    <div class="sticker sticker-star">✦</div>

</div>

</section>


<!-- FRAME GALLERY SECTION -->
<section class="section container">

    <div class="section-heading">
        <div>
            <h2>
                Pilih <em>gaya fotomu.</em>
            </h2>
        </div>

        <a class="text-link" href="gallery.php">
            Lihat Semua Bingkai →
        </a>
    </div>

    <div class="frame-grid">

        <!-- Classic Frame -->
        <a class="frame-card" href="studio.php?frame=classic">
            <div class="frame-preview preview-classic">
                <b>PHOTOCKREK</b>
                <span>♡　✦　♡</span>
                <small>kenanganmu</small>
            </div>

            <strong>Classic White</strong>
            <small>Sederhana dan elegan</small>
        </a>


        <!-- Pink Frame -->
        <a class="frame-card" href="studio.php?frame=pink">
            <div class="frame-preview preview-pink">
                <b>LOVE NOTE</b>
                <span>♡　✦　♡</span>
                <small>dengan penuh cinta</small>
            </div>

            <strong>Lovely Pink</strong>
            <small>Manis dan lembut</small>
        </a>


        <!-- Retro Frame -->
        <a class="frame-card" href="studio.php?frame=retro">
            <div class="frame-preview preview-retro">
                <b>GOOD TIMES</b>
                <span>♡　✦　♡</span>
                <small>kenangan sepanjang masa</small>
            </div>

            <strong>Retro Film</strong>
            <small>Nuansa klasik dan nostalgia</small>
        </a>


        <!-- Y2K Frame -->
        <a class="frame-card" href="studio.php?frame=y2k">
            <div class="frame-preview preview-y2k">
                <b>☆ Y2K ☆</b>
                <span>♡　✦　♡</span>
                <small>tampil ikonik!</small>
            </div>

            <strong>Y2K Style</strong>
            <small>Ceria dan penuh gaya</small>
        </a>

    </div>

</section>


<!-- HOW IT WORKS SECTION -->
<section class="section steps-section">

    <div class="container">

        <div class="center-heading">
            <h2>
                Semudah <em>tiga langkah!</em>
            </h2>
        </div>

        <div class="steps-grid">

            <!-- Step 1 -->
            <article class="step-card">
                <span>01</span>

                <div class="step-icon">☀</div>

                <h3>Persiapkan Dirimu</h3>

                <p>
                    Izinkan akses kamera dan siapkan pose terbaikmu
                    sebelum mulai berfoto.
                </p>
            </article>


            <!-- Step 2 -->
            <article class="step-card">
                <span>02</span>
				<div class="step-icon">☺</div>
                

                <h3>Mulai Berpose</h3>

                <p>
                    Pilih hitung mundur dan abadikan setiap
                    ekspresi terbaikmu.
                </p>
            </article>


            <!-- Step 3 -->
            <article class="step-card">
                <span>03</span>

                <div class="step-icon">♡</div>

                <h3>Simpan Kenangan</h3>

                <p>
                    Edit hasil fotomu, unduh, atau kirimkan
                    langsung ke email.
                </p>
            </article>

        </div>

    </div>

</section>


<!-- CALL TO ACTION SECTION -->
<section class="cta container">

    <div>
        <h2>
            Siap mengabadikan<br>
            momen berkesan?
        </h2>

        <p>
            Kenangan favorit berikutnya hanya berjarak
            satu klik saja.
        </p>

        <a class="btn btn-dark" href="studio.php">
            Mulai PhotoCkrek
        </a>
    </div>

    <div class="cta-doodle">
        ☺
        <span>✦</span>
    </div>

</section>

<?php require 'includes/footer.php'; ?>
