<?php

$pageTitle = 'Editor Foto';
$extraCss = 'css/editor.css';

require 'includes/header.php';

?>

<!-- HALAMAN EDITOR FOTO -->
<section class="editor-page container">

    <!-- JUDUL EDITOR -->
    <div class="editor-heading">

        <h1>
            Sedikit sentuhan, <em>banyak cerita.</em>
        </h1>

        <p>
            Kreasikan fotomu dengan bingkai, filter, penyesuaian warna, stiker, dan teks.
            Pratinjau akan diperbarui setiap kali kamu melakukan perubahan.
        </p>
    </div>

    <div class="editor-layout">

        <!-- PANEL PRATINJAU FOTO -->
        <section class="canvas-panel">

            <div class="preview-heading">
                <b>Foto PhotoCkrek-mu</b>
                <span>PRATINJAU LANGSUNG</span>
            </div>

            <canvas id="photoCanvas"></canvas>

            <div class="canvas-actions">
                <button type="button" class="btn btn-outline" id="resetEditor">
                    Atur Ulang
                </button>

                <button type="button" class="btn btn-outline" id="backResult">
                    ← Lihat Hasil Foto atau Retake
                </button>
            </div>

        </section>

        <!-- PANEL PENGATURAN EDITOR -->
        <aside class="tools-panel">

            <!-- PILIH BINGKAI -->
            <div class="tool-group">
                <h3>01 · Gaya Bingkai</h3>

                <select id="editFrame">
                    <option value="classic">Classic White</option>
                    <option value="pink">Lovely Pink</option>
                    <option value="retro">Retro Film</option>
                    <option value="y2k">Y2K Style</option>
                    <option value="minimal">Minimalist</option>
                </select>
            </div>

            <!-- FILTER FOTO -->
            <div class="tool-group">
                <h3>02 · Filter Foto</h3>

                <div class="filter-options">
                    <button type="button" class="filter-option active" data-filter="none">
                        Original
                    </button>

                    <button type="button" class="filter-option" data-filter="vintage">
                        Vintage
                    </button>

                    <button type="button" class="filter-option" data-filter="warm">
                        Warm
                    </button>

                    <button type="button" class="filter-option" data-filter="bw">
                        B&W
                    </button>

                    <button type="button" class="filter-option" data-filter="pinkfilter">
                        Soft Pink
                    </button>
                </div>
            </div>

            <!-- PENYESUAIAN FOTO -->
            <div class="tool-group adjustment-group">
                <h3>03 · Penyesuaian Foto</h3>

                <div class="adjustment-controls">

                    <div class="adjustment-control">
                        <label class="adjustment-label" for="brightnessControl">
                            <span>Brightness</span>
                            <output id="brightnessValue" for="brightnessControl">100%</output>
                        </label>
                        <input
                            class="adjustment-slider"
                            id="brightnessControl"
                            type="range"
                            min="0"
                            max="200"
                            step="1"
                            value="100"
                        >
                    </div>

                    <div class="adjustment-control">
                        <label class="adjustment-label" for="contrastControl">
                            <span>Contrast</span>
                            <output id="contrastValue" for="contrastControl">100%</output>
                        </label>
                        <input
                            class="adjustment-slider"
                            id="contrastControl"
                            type="range"
                            min="0"
                            max="200"
                            step="1"
                            value="100"
                        >
                    </div>

                    <div class="adjustment-control">
                        <label class="adjustment-label" for="saturationControl">
                            <span>Saturation</span>
                            <output id="saturationValue" for="saturationControl">100%</output>
                        </label>
                        <input
                            class="adjustment-slider"
                            id="saturationControl"
                            type="range"
                            min="0"
                            max="200"
                            step="1"
                            value="100"
                        >
                    </div>

                    <div class="adjustment-control">
                        <label class="adjustment-label" for="temperatureControl">
                            <span>Temperature</span>
                            <output id="temperatureValue" for="temperatureControl">Normal</output>
                        </label>
                        <input
                            class="adjustment-slider"
                            id="temperatureControl"
                            type="range"
                            min="-100"
                            max="100"
                            step="1"
                            value="0"
                        >
                        <div class="temperature-hint">
                            <span>Dingin</span>
                            <span>Hangat</span>
                        </div>
                    </div>

                </div>

                <button
                    type="button"
                    class="flip-mirror-btn"
                    id="flipMirror"
                    aria-pressed="false"
                >
                    ↔ Flip / Mirror
                </button>

                <p class="adjustment-note">
                    Flip / Mirror membalik foto secara horizontal.
                </p>
            </div>

            <!-- TATA LETAK FOTO -->
            <div class="tool-group">
                <h3>04 · Tata Letak</h3>

                <select id="editLayout">
                    <option value="vertical">Strip Vertikal</option>
                    <option value="horizontal">Strip Horizontal</option>
                    <option value="grid">Kotak (Grid)</option>
                </select>
            </div>

            <!-- WARNA LATAR -->
            <div class="tool-group">
                <h3>05 · Warna Latar</h3>

                <div class="color-options">
                    <button
                        type="button"
                        data-color="#ffffff"
                        style="--swatch:#fff"
                        aria-label="Putih"
                    ></button>

                    <button
                        type="button"
                        data-color="#f7dce5"
                        style="--swatch:#f7dce5"
                        aria-label="Merah Muda"
                    ></button>

                    <button
                        type="button"
                        data-color="#e6e1f7"
                        style="--swatch:#e6e1f7"
                        aria-label="Lavender"
                    ></button>

                    <button
                        type="button"
                        data-color="#f8e8a6"
                        style="--swatch:#f8e8a6"
                        aria-label="Kuning"
                    ></button>

                    <button
                        type="button"
                        data-color="#fff8ed"
                        style="--swatch:#fff8ed"
                        aria-label="Krem"
                    ></button>
                </div>
            </div>

            <!-- STIKER DAN TEKS -->
            <div class="tool-group">
                <h3>06 · Hiasan Lucu</h3>

                <div class="sticker-options">
                    <button type="button" data-sticker="♡">♡ Hati</button>
                    <button type="button" data-sticker="✦">✦ Kilau</button>
                    <button type="button" data-sticker="☺">☺ Senyum</button>
                    <button type="button" data-sticker="✿">✿ Bunga</button>
                </div>

                <label class="caption-label">
                    Tambahkan Teks

                    <input
                        id="captionText"
                        maxlength="45"
                        placeholder="hal kecil, hari yang indah..."
                    >
                </label>
            </div>

            <!-- TOMBOL AKSI EDITOR -->
            <div class="editor-buttons">

                <button
                    type="button"
                    class="btn btn-dark btn-full"
                    id="downloadPhoto"
                >
                    Unduh Foto ↓
                </button>

                <button
                    type="button"
                    class="btn btn-soft btn-full"
                    id="sendEmail"
                >
                    Kirim ke Email
                </button>

            </div>

        </aside>

    </div>

</section>


<!-- MODAL KIRIM EMAIL -->
<div class="modal-backdrop" id="emailModal" hidden>

    <div class="email-modal">

        <button
            type="button"
            class="modal-close"
            id="closeEmail"
            aria-label="Tutup"
        >
            ×
        </button>

        <h2>
            Bagikan <em>momen berhargamu.</em>
        </h2>

        <p>
            Kami akan mengirimkan hasil photo strip-mu
            langsung ke alamat email tujuan.
        </p>

        <form id="emailForm">

            <!-- NAMA PENERIMA -->
            <label>
                Nama Penerima
                <small>(opsional)</small>

                <input
                    name="recipient_name"
                    maxlength="80"
                    placeholder="Nama kamu"
                >
            </label>

            <!-- EMAIL PENERIMA -->
            <label>
                Alamat Email
                <span class="required">*</span>

                <input
                    name="recipient_email"
                    type="email"
                    required
                    placeholder="contoh@gmail.com"
                >
            </label>

            <!-- SUBJEK EMAIL -->
            <label>
                Subjek Email

                <input
                    name="subject"
                    maxlength="120"
                    value="Kenangan PhotoCkrek-mu 📸"
                    required
                >
            </label>

            <!-- PESAN PRIBADI -->
            <label>
                Pesan Pribadi
                <small>(opsional)</small>

                <textarea
                    name="message"
                    rows="3"
                    maxlength="500"
                    placeholder="Pesan untuk foto ini..."
                ></textarea>
            </label>

            <!-- PRATINJAU LAMPIRAN -->
            <div class="email-thumb">
                <div id="emailThumb">📸</div>

                <span>
                    Photo Strip PhotoCkrek-mu<br>
                    <small>Terlampir dalam email</small>
                </span>
            </div>

            <!-- STATUS PENGIRIMAN -->
            <p
                class="form-status"
                id="emailStatus"
                aria-live="polite"
            ></p>

            <button
                class="btn btn-dark btn-full"
                id="submitEmail"
                type="submit"
            >
                Kirim Foto
            </button>

        </form>

    </div>

</div>

<!-- MODAL FEEDBACK PHOTOCKREK -->
<div class="modal-backdrop feedback-backdrop" id="feedbackModal" hidden>

    <section
        class="email-modal feedback-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedbackTitle"
    >

        <button
            type="button"
            class="modal-close"
            id="closeFeedback"
            aria-label="Tutup formulir feedback"
        >
            ×
        </button>

        <h2 id="feedbackTitle">
            Bagaimana pengalamanmu?
        </h2>

        <p>
            Terima kasih sudah menggunakan PhotoCkrek. Ceritakan pengalamanmu
            agar kami bisa terus meningkatkan layanan ini.
        </p>

        <form id="feedbackForm" novalidate>

            <!-- PENILAIAN BINTANG -->
            <fieldset class="feedback-rating-field">
                <legend>Seberapa puas kamu menggunakan PhotoCkrek?</legend>

                <div class="feedback-rating-buttons" role="group" aria-label="Pilih rating dari satu sampai lima">
                    <button type="button" class="feedback-star is-active" data-rating="1" aria-label="1 dari 5 bintang" aria-pressed="false">★</button>
                    <button type="button" class="feedback-star is-active" data-rating="2" aria-label="2 dari 5 bintang" aria-pressed="false">★</button>
                    <button type="button" class="feedback-star is-active" data-rating="3" aria-label="3 dari 5 bintang" aria-pressed="false">★</button>
                    <button type="button" class="feedback-star is-active" data-rating="4" aria-label="4 dari 5 bintang" aria-pressed="false">★</button>
                    <button type="button" class="feedback-star is-active" data-rating="5" aria-label="5 dari 5 bintang" aria-pressed="true">★</button>
                </div>

                <input type="hidden" name="rating" id="feedbackRating" value="5">
                <p class="feedback-rating-label" id="feedbackRatingLabel" aria-live="polite">Sangat puas</p>
            </fieldset>

            <!-- HAL YANG DISUKAI -->
            <label class="feedback-form-label" for="feedbackReason">
                Apa yang paling kamu sukai?
                <select name="reason" id="feedbackReason">
                    <option value="Mudah digunakan">Mudah digunakan</option>
                    <option value="Pilihan frame menarik">Pilihan frame menarik</option>
                    <option value="Hasil foto bagus">Hasil foto bagus</option>
                    <option value="Fitur editor menarik">Fitur editor menarik</option>
                    <option value="Lainnya">Lainnya</option>
                </select>
            </label>

            <!-- SARAN PENGGUNA -->
            <label class="feedback-form-label" for="feedbackSuggestion">
                Ada saran atau masukan untuk kami?
                <textarea
                    name="suggestion"
                    id="feedbackSuggestion"
                    rows="3"
                    maxlength="1000"
                    placeholder="Tulis pengalaman atau saranmu di sini..."
                ></textarea>
            </label>

            <!-- EMAIL DAN PERSETUJUAN PROMOSI -->
            <div class="feedback-consent-block">
                <label class="feedback-form-label" for="feedbackEmail">
                    Alamat email <small>(opsional)</small>
                    <input
                        type="email"
                        name="email"
                        id="feedbackEmail"
                        maxlength="254"
                        autocomplete="email"
                        placeholder="nama@gmail.com"
                    >
                </label>

                <label class="feedback-checkbox" for="marketingConsent">
                    <input
                        type="checkbox"
                        name="marketing_consent"
                        id="marketingConsent"
                        value="1"
                    >
                    <span>
                        Saya bersedia menerima informasi fitur terbaru, koleksi frame,
                        dan promosi PhotoCkrek melalui email. Saya dapat berhenti
                        berlangganan kapan saja.
                    </span>
                </label>

                <small class="feedback-privacy-note">
                    Email hanya akan digunakan untuk informasi dan promosi apabila
                    kamu mengisi alamat email serta memberikan persetujuan di atas.
                </small>
            </div>

            <!-- HONEYPOT ANTI-SPAM: BIARKAN KOSONG -->
            <label class="feedback-honeypot" aria-hidden="true">
                Website
                <input type="text" name="company_website" tabindex="-1" autocomplete="off">
            </label>

            <p class="form-status" id="feedbackStatus" role="status" aria-live="polite"></p>

            <div class="feedback-actions">
                <button type="button" class="btn btn-outline" id="skipFeedback">
                    Nanti saja
                </button>

                <button type="submit" class="btn btn-dark" id="submitFeedback">
                    Kirim Penilaian
                </button>
            </div>

        </form>

    </section>

</div>

<script src="js/editor.js"></script>

<?php require 'includes/footer.php'; ?>
