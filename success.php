<?php

$pageTitle = 'Email Berhasil Dikirim';
$extraCss = 'css/editor.css';
$extraJs = 'js/success.js';

require 'includes/header.php';

?>

<!-- =====================================================
     HALAMAN EMAIL BERHASIL DIKIRIM
===================================================== -->

<section class="success-page container">

    <div class="success-art">
        <img src="images/Logo.png" alt="Logo PhotoCkrek">
    </div>

    <span class="eyebrow">BERHASIL DIKIRIM!</span>

    <h1>
        Kenanganmu<br>
        <em>sudah terkirim!</em>
    </h1>

    <p>
        Foto berhasil dikirim ke
        <strong id="sentEmail">kotak masuk email kamu</strong>.
    </p>

    <p>Yuk, cek email dan simpan kenangan manismu!</p>

    <p class="email-check-note">
    Belum menemukan fotonya? Cek folder
    <strong>Promosi</strong> atau <strong>Spam</strong> di Gmail.
    </p>

    <div class="success-actions">

        <button
            class="btn btn-dark"
            id="successDownload"
            type="button"
        >
            Unduh Foto ↓
        </button>

        <button
            class="btn btn-outline"
            type="button"
            id="openEmail"
        >
            Kirim Email Lain
        </button>

        <button
            class="btn btn-outline"
            type="button"
            id="openFeedback"
        >
            Beri Penilaian
        </button>

        <a class="text-link" href="studio.php">
            Ambil Foto Lagi ↗
        </a>

    </div>

</section>


<!-- =====================================================
     MODAL KIRIM EMAIL
===================================================== -->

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

        <span class="eyebrow">KIRIM KENANGANMU</span>

        <h2>
            Bagikan <em>momen berhargamu.</em>
        </h2>

        <p>
            Kami akan mengirimkan kembali hasil photo strip-mu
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
                    placeholder="Sedikit pesan dariku..."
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
                Kirim Foto 💌
            </button>

        </form>

    </div>

</div>


<!-- =====================================================
     MODAL FEEDBACK PHOTOCKREK
     STRUKTUR DISESUAIKAN DENGAN EDITOR.PHP
===================================================== -->

<div
    class="modal-backdrop feedback-backdrop"
    id="feedbackModal"
    hidden
>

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

            <!-- =========================================
                 1. PENILAIAN BINTANG
            ========================================== -->

            <fieldset class="feedback-rating-field">

                <legend>
                    Seberapa puas kamu menggunakan PhotoCkrek?
                </legend>

                <div
                    class="feedback-rating-buttons"
                    role="group"
                    aria-label="Pilih rating dari satu sampai lima"
                >

                    <button
                        type="button"
                        class="feedback-star is-active"
                        data-rating="1"
                        aria-label="1 dari 5 bintang"
                        aria-pressed="false"
                    >★</button>

                    <button
                        type="button"
                        class="feedback-star is-active"
                        data-rating="2"
                        aria-label="2 dari 5 bintang"
                        aria-pressed="false"
                    >★</button>

                    <button
                        type="button"
                        class="feedback-star is-active"
                        data-rating="3"
                        aria-label="3 dari 5 bintang"
                        aria-pressed="false"
                    >★</button>

                    <button
                        type="button"
                        class="feedback-star is-active"
                        data-rating="4"
                        aria-label="4 dari 5 bintang"
                        aria-pressed="false"
                    >★</button>

                    <button
                        type="button"
                        class="feedback-star is-active"
                        data-rating="5"
                        aria-label="5 dari 5 bintang"
                        aria-pressed="true"
                    >★</button>

                </div>

                <input
                    type="hidden"
                    name="rating"
                    id="feedbackRating"
                    value="5"
                >

                <p
                    class="feedback-rating-label"
                    id="feedbackRatingLabel"
                    aria-live="polite"
                >
                    Sangat puas
                </p>

            </fieldset>


            <!-- =========================================
                 2. HAL YANG DISUKAI
            ========================================== -->

            <label
                class="feedback-form-label"
                for="feedbackReason"
            >

                Apa yang paling kamu sukai?

                <select
                    name="reason"
                    id="feedbackReason"
                >

                    <option value="Mudah digunakan">
                        Mudah digunakan
                    </option>

                    <option value="Pilihan frame menarik">
                        Pilihan frame menarik
                    </option>

                    <option value="Hasil foto bagus">
                        Hasil foto bagus
                    </option>

                    <option value="Fitur editor menarik">
                        Fitur editor menarik
                    </option>

                    <option value="Lainnya">
                        Lainnya
                    </option>

                </select>

            </label>


            <!-- =========================================
                 3. SARAN PENGGUNA
            ========================================== -->

            <label
                class="feedback-form-label"
                for="feedbackSuggestion"
            >

                Ada saran atau masukan untuk kami?

                <textarea
                    name="suggestion"
                    id="feedbackSuggestion"
                    rows="3"
                    maxlength="1000"
                    placeholder="Tulis pengalaman atau saranmu di sini..."
                ></textarea>

            </label>


            <!-- =========================================
                 4. EMAIL DAN PERSETUJUAN PROMOSI
            ========================================== -->

            <div class="feedback-consent-block">

                <!-- ALAMAT EMAIL -->

                <label
                    class="feedback-form-label"
                    for="feedbackEmail"
                >

                    Alamat email
                    <small>(opsional)</small>

                    <input
                        type="email"
                        name="email"
                        id="feedbackEmail"
                        maxlength="254"
                        autocomplete="email"
                        placeholder="nama@gmail.com"
                    >

                </label>


                <!-- PERSETUJUAN PROMOSI -->

                <label
                    class="feedback-checkbox"
                    for="marketingConsent"
                >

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


                <!-- PRIVASI EMAIL -->

                <small class="feedback-privacy-note">
                    Email hanya akan digunakan untuk informasi dan promosi apabila
                    kamu mengisi alamat email serta memberikan persetujuan di atas.
                </small>

            </div>


            <!-- =========================================
                 5. HONEYPOT ANTI-SPAM
            ========================================== -->

            <label
                class="feedback-honeypot"
                aria-hidden="true"
            >

                Website

                <input
                    type="text"
                    name="company_website"
                    tabindex="-1"
                    autocomplete="off"
                >

            </label>


            <!-- =========================================
                 6. STATUS FEEDBACK
            ========================================== -->

            <p
                class="form-status"
                id="feedbackStatus"
                role="status"
                aria-live="polite"
            ></p>


            <!-- =========================================
                 7. TOMBOL FEEDBACK
            ========================================== -->

            <div class="feedback-actions">

                <button
                    type="button"
                    class="btn btn-outline"
                    id="skipFeedback"
                >
                    Nanti saja
                </button>

                <button
                    type="submit"
                    class="btn btn-dark"
                    id="submitFeedback"
                >
                    Kirim Penilaian
                </button>

            </div>

        </form>

    </section>

</div>


<!-- =====================================================
     MODAL DUKUNGAN PHOTOCKREK / QRIS
===================================================== -->

<div
    class="support-modal-backdrop"
    id="supportModal"
    hidden
>

    <div
        class="support-modal"
        role="dialog"
        aria-modal="true"
    >

        <button
            type="button"
            class="support-modal-close"
            id="closeSupport"
            aria-label="Tutup"
        >
            ×
        </button>


        <h2 id="supportTitle">
            Bantu PhotoCkrek<br>
            <em>terus berkembang.</em>
        </h2>


        <div class="support-qris">

            <h3>Pindai QRIS</h3>

            <p>Setiap dukungan sangat berarti.</p>

            <div class="qris-image-wrapper">

                <img
                    src="images/qris-photockrek.png"
                    alt="QRIS untuk dukungan PhotoCkrek"
                    class="qris-image"
                >

            </div>

        </div>


        <p class="support-note">
            Dukungan sepenuhnya sukarela dan tidak wajib.
            Terima kasih telah menjadi bagian dari perjalanan PhotoCkrek! ♡
        </p>


        <button
            type="button"
            class="btn btn-dark btn-full"
            id="closeSupportButton"
        >
            Nanti saja
        </button>

    </div>

</div>


<!-- =====================================================
     SCRIPT MODAL DUKUNGAN
===================================================== -->

<script>

document.addEventListener('DOMContentLoaded', function () {

    const modal = document.getElementById('supportModal');

    if (!modal) return;

    const closeButton = document.getElementById('closeSupport');
    const closeBottom = document.getElementById('closeSupportButton');

    document.body.appendChild(modal);


    function openSupportModal() {

        modal.hidden = false;

        modal.style.setProperty('display', 'flex', 'important');
        modal.style.setProperty('position', 'fixed', 'important');
        modal.style.setProperty('inset', '0', 'important');
        modal.style.setProperty('z-index', '999999', 'important');

        document.body.style.overflow = 'hidden';

    }


    function closeSupportModal() {

        modal.style.setProperty('display', 'none', 'important');

        modal.hidden = true;

        document.body.style.overflow = '';

    }


    // Tampilkan modal dukungan ketika halaman dibuka
    openSupportModal();


    closeButton?.addEventListener('click', closeSupportModal);

    closeBottom?.addEventListener('click', closeSupportModal);


    modal.addEventListener('click', function (event) {

        if (event.target === modal) {
            closeSupportModal();
        }

    });


    document.addEventListener('keydown', function (event) {

        if (event.key === 'Escape' && !modal.hidden) {
            closeSupportModal();
        }

    });

});

</script>


<?php require 'includes/footer.php'; ?>
