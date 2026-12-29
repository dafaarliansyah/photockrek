<?php

$pageTitle = 'Galeri Bingkai';

require 'includes/header.php';

?>

<!-- PAGE INTRO -->
<section class="page-intro container">

    <h1>
        Bingkai untuk<br>
        <em>setiap cerita.</em>
    </h1>

    <p>
        Temukan bingkai yang sesuai dengan gayamu.
        Pilih favoritmu dan mulai abadikan momen spesial.
    </p>

</section>


<!-- GALLERY SECTION -->
<section class="container gallery-section">

    <!-- FILTER KATEGORI -->
    <div
        class="filter-row"
        role="group"
        aria-label="Filter kategori bingkai"
    >

        <button
            class="filter-chip active"
            data-filter="all"
            type="button"
        >
            Semua Bingkai
        </button>

        <button
            class="filter-chip"
            data-filter="classic"
            type="button"
        >
            Klasik
        </button>

        <button
            class="filter-chip"
            data-filter="cute"
            type="button"
        >
            Imut
        </button>

        <button
            class="filter-chip"
            data-filter="retro"
            type="button"
        >
            Retro
        </button>

        <button
            class="filter-chip"
            data-filter="y2k"
            type="button"
        >
            Y2K
        </button>

        <button
            class="filter-chip"
            data-filter="minimalist"
            type="button"
        >
            Minimalis
        </button>

    </div>


    <!-- DAFTAR BINGKAI -->
    <div class="frame-grid gallery-grid">

        <?php

        // Daftar bingkai yang tersedia
        $frames = [

            [
                'classic',
                'Classic White',
                'classic',
                'Sederhana dan elegan',
                'classic'
            ],

            [
                'pink',
                'Lovely Pink',
                'cute',
                'Manis dan lembut',
                'pink'
            ],

            [
                'retro',
                'Retro Film',
                'retro',
                'Nuansa klasik dan nostalgia',
                'retro'
            ],

            [
                'y2k',
                'Y2K Style',
                'y2k',
                'Ceria dan penuh gaya',
                'y2k'
            ],

            [
                'minimal',
                'Minimalist',
                'minimalist',
                'Simpel dan bersih',
                'minimal'
            ]

        ];


        // Menampilkan setiap bingkai
        foreach ($frames as $frame):

        ?>

            <article
                class="frame-card gallery-item"
                data-category="<?= e($frame[2]) ?>"
            >

                <div class="frame-preview preview-<?= e($frame[4]) ?>">

                    <b>
                        <?= e(strtoupper($frame[1])) ?>
                    </b>

                    <span>♡　✦　♡</span>

                    <small>PHOTOCKREK</small>

                </div>

                <strong>
                    <?= e($frame[1]) ?>
                </strong>

                <small>
                    <?= e($frame[3]) ?>
                </small>

                <a
                    class="btn btn-outline btn-small use-frame"
                    href="studio.php?frame=<?= e($frame[0]) ?>"
                >
                    Gunakan Bingkai
                </a>

            </article>

        <?php endforeach; ?>

    </div>

</section>


<?php require 'includes/footer.php'; ?>
