(() => {
    'use strict';

    // =====================================================
    // ELEMENT
    // =====================================================

    const sentEmail = document.getElementById('sentEmail');
    const downloadButton = document.getElementById('successDownload');

    const openEmailButton = document.getElementById('openEmail');
    const closeEmailButton = document.getElementById('closeEmail');

    const emailModal = document.getElementById('emailModal');
    const emailForm = document.getElementById('emailForm');

    const emailThumb = document.getElementById('emailThumb');
    const emailStatus = document.getElementById('emailStatus');
    const submitEmail = document.getElementById('submitEmail');

    // Feedback
    const openFeedbackButton = document.getElementById('openFeedback');
    const feedbackModal = document.getElementById('feedbackModal');
    const feedbackForm = document.getElementById('feedbackForm');

    const feedbackRatingInput = document.getElementById('feedbackRating');
    const feedbackRatingLabel = document.getElementById('feedbackRatingLabel');

    const feedbackRatingButtons = feedbackModal
        ? Array.from(feedbackModal.querySelectorAll('[data-rating]'))
        : [];


    // =====================================================
    // DATA EMAIL DAN FOTO
    // =====================================================

    const lastEmail = localStorage.getItem('photockrek_last_email');
    const finalPhoto = localStorage.getItem('photockrek_final_photo');

    if (sentEmail) {
        sentEmail.textContent = lastEmail || 'kotak masuk email kamu';
    }


    // =====================================================
    // HELPER MODAL
    // =====================================================

    function openModal(modal) {
        if (!modal) return;

        modal.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    function closeModal(modal) {
        if (!modal) return;

        modal.hidden = true;

        // Jangan membuka scroll jika modal lain masih terbuka.
        const anotherModalOpen = [
            emailModal,
            feedbackModal,
            document.getElementById('supportModal')
        ].some(item => item && !item.hidden);

        if (!anotherModalOpen) {
            document.body.style.overflow = '';
        }
    }


    // =====================================================
    // DOWNLOAD FOTO
    // =====================================================

    downloadButton?.addEventListener('click', () => {
        const photo = localStorage.getItem('photockrek_final_photo');

        if (!photo) {
            alert('Foto tidak ditemukan. Silakan ambil foto kembali.');
            location.href = 'studio.php';
            return;
        }

        const link = document.createElement('a');

        link.href = photo;
        link.download = 'PhotoCkrek-Memories.jpg';

        document.body.appendChild(link);
        link.click();
        link.remove();
    });


    // =====================================================
    // MODAL EMAIL
    // =====================================================

    openEmailButton?.addEventListener('click', () => {

        const photo = localStorage.getItem('photockrek_final_photo');

        if (!photo) {
            alert('Foto tidak ditemukan. Silakan ambil foto kembali.');
            location.href = 'studio.php';
            return;
        }

        if (emailThumb) {
            emailThumb.innerHTML = '';

            const image = document.createElement('img');

            image.src = photo;
            image.alt = 'Pratinjau foto PhotoCkrek';

            emailThumb.appendChild(image);
        }

        const recipientInput = emailForm?.elements.namedItem('recipient_email');

        if (recipientInput && lastEmail) {
            recipientInput.value = lastEmail;
        }

        openModal(emailModal);
    });


    closeEmailButton?.addEventListener('click', () => {
        closeModal(emailModal);
    });

    emailModal?.addEventListener('click', event => {
        if (event.target === emailModal) {
            closeModal(emailModal);
        }
    });


    // =====================================================
    // KIRIM EMAIL ULANG
    // =====================================================

    emailForm?.addEventListener('submit', async event => {

        event.preventDefault();

        if (!emailForm.reportValidity()) return;

        const photo = localStorage.getItem('photockrek_final_photo');

        if (!photo) {
            if (emailStatus) {
                emailStatus.textContent =
                    'Foto tidak ditemukan. Silakan ambil foto kembali.';
            }
            return;
        }

        if (submitEmail) {
            submitEmail.disabled = true;
            submitEmail.textContent = 'Mengirim kenangan...';
        }

        if (emailStatus) {
            emailStatus.textContent = 'Menyiapkan foto...';
        }

        try {

            const formData = new FormData(emailForm);

            const params = {
                recipient_name: formData.get('recipient_name') || 'there',
                recipient_email: formData.get('recipient_email'),
                subject: formData.get('subject'),
                message: formData.get('message') || '',
                photo_attachment: photo,
                photo_filename: 'PhotoCkrek-Memories.jpg'
            };

            if (emailStatus) {
                emailStatus.textContent = 'Mengirim foto...';
            }

            const response = await fetch('api/send_email.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(params)
            });

            const responseText = await response.text();

            let result;

            try {
                result = JSON.parse(responseText);
            } catch {
                throw new Error('Respons server tidak valid.');
            }

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Email gagal dikirim.');
            }


            // Catat riwayat email.

            let currentSettings = {};

            try {
                currentSettings = JSON.parse(
                    localStorage.getItem('photockrek_settings') || '{}'
                );
            } catch {
                currentSettings = {};
            }

            await fetch('api/log_email.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    recipient_name: params.recipient_name,
                    recipient_email: params.recipient_email,
                    subject: params.subject,
                    session_id: currentSettings.sessionId
                })
            }).catch(() => {});


            // Simpan email terbaru.

            localStorage.setItem(
                'photockrek_last_email',
                params.recipient_email
            );

            if (sentEmail) {
                sentEmail.textContent = params.recipient_email;
            }

            closeModal(emailModal);

            emailForm.reset();

            alert('Email berhasil dikirim kembali! ♡');

        } catch (error) {

            if (emailStatus) {
                emailStatus.textContent =
                    'Belum berhasil mengirim: ' +
                    (error.message || 'Periksa koneksi internet kamu.');
            }

        } finally {

            if (submitEmail) {
                submitEmail.disabled = false;
                submitEmail.textContent = 'Kirim Foto 💌';
            }

        }

    });


    // =====================================================
    // FEEDBACK RATING
    // =====================================================

    const feedbackRatingTexts = {
        1: 'Sangat kecewa',
        2: 'Kurang puas',
        3: 'Cukup',
        4: 'Puas',
        5: 'Sangat puas'
    };

    function setFeedbackRating(value) {

        const rating = Math.min(5, Math.max(1, Number(value) || 5));

        if (feedbackRatingInput) {
            feedbackRatingInput.value = String(rating);
        }

        feedbackRatingButtons.forEach(button => {

            const buttonRating = Number(button.dataset.rating);
            const selected = buttonRating <= rating;

            button.classList.toggle('is-active', selected);

            button.setAttribute(
                'aria-pressed',
                String(buttonRating === rating)
            );

        });

        if (feedbackRatingLabel) {
            feedbackRatingLabel.textContent = feedbackRatingTexts[rating];
        }

    }


// =====================================================
// MEMBUKA MODAL FEEDBACK
// =====================================================

function openFeedbackModal() {

    if (!feedbackModal || !feedbackForm) return;

    feedbackForm.reset();

    setFeedbackRating(5);

    const status = document.getElementById('feedbackStatus');
    const submitButton = document.getElementById('submitFeedback');

    if (status) {
        status.textContent = '';
    }

    if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = 'Kirim Penilaian';
    }

    openModal(feedbackModal);
}

// Tombol penilaian pada halaman Success
openFeedbackButton?.addEventListener('click', openFeedbackModal);


    // =====================================================
    // PILIH BINTANG
    // =====================================================

    feedbackRatingButtons.forEach(button => {

        button.addEventListener('click', () => {
            setFeedbackRating(button.dataset.rating);
        });

    });


    // =====================================================
    // TUTUP MODAL FEEDBACK
    // =====================================================

    document.getElementById('closeFeedback')?.addEventListener(
        'click',
        () => closeModal(feedbackModal)
    );

    document.getElementById('skipFeedback')?.addEventListener(
        'click',
        () => closeModal(feedbackModal)
    );

    feedbackModal?.addEventListener('click', event => {

        if (event.target === feedbackModal) {
            closeModal(feedbackModal);
        }

    });


    // =====================================================
    // KIRIM FEEDBACK
    // =====================================================

    feedbackForm?.addEventListener('submit', async event => {

        event.preventDefault();

        const form = event.currentTarget;

        const status = document.getElementById('feedbackStatus');
        const submitButton = document.getElementById('submitFeedback');

        const emailInput = document.getElementById('feedbackEmail');
        const consentInput = document.getElementById('marketingConsent');

        const consent = Boolean(consentInput?.checked);

        let email = (emailInput?.value || '').trim();

        // Email hanya dikirim jika pengguna menyetujui promosi.

        if (!consent) {
            email = '';

            if (emailInput) {
                emailInput.value = '';
            }
        }

        if (!form.reportValidity()) return;

        if (consent && !email) {

            if (status) {
                status.textContent =
                    'Masukkan email untuk menerima informasi PhotoCkrek.';
            }

            emailInput?.focus();

            return;
        }


        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = 'Mengirim...';
        }

        if (status) {
            status.textContent = 'Mengirim penilaianmu...';
        }


        const payload = {

            rating: Number(feedbackRatingInput?.value || 5),

            reason: document.getElementById('feedbackReason')?.value || '',

            suggestion:
                document.getElementById('feedbackSuggestion')?.value || '',

            email: consent ? email : '',

            marketing_consent: consent,

            company_website:
                form.elements.company_website?.value || '',

            source: 'success_page'

        };


        try {

            const response = await fetch('api/submit_feedback.php', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(payload)

            });


            const responseText = await response.text();

            let result;

            try {
                result = JSON.parse(responseText);
            } catch {
                throw new Error('Respons server tidak valid.');
            }


            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Feedback belum berhasil dikirim.'
                );
            }


            if (status) {
                status.textContent =
                    'Terima kasih! Penilaian dan masukanmu berhasil dikirim. ♡';
            }

            if (submitButton) {
                submitButton.textContent = 'Berhasil dikirim';
            }


            window.setTimeout(() => {

                closeModal(feedbackModal);

                feedbackForm.reset();

                setFeedbackRating(5);

            }, 1600);


        } catch (error) {

            console.error('Pengiriman feedback gagal:', error);

            if (status) {
                status.textContent =
                    error.message || 'Terjadi kesalahan. Coba kembali.';
            }

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = 'Coba Kirim Kembali';
            }

        }

    });


    // =====================================================
    // TOMBOL ESCAPE
    // =====================================================

    document.addEventListener('keydown', event => {

        if (event.key !== 'Escape') return;

        if (feedbackModal && !feedbackModal.hidden) {
            closeModal(feedbackModal);
            return;
        }

        if (emailModal && !emailModal.hidden) {
            closeModal(emailModal);
        }

    });


    // =====================================================
    // INISIALISASI RATING
    // =====================================================

    setFeedbackRating(5);

})();
