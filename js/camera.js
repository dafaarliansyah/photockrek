(() => {
    'use strict';

    // =====================================================
    // PHOTOCKREK — CAMERA SYSTEM (HD)
    // Normal Mode & Retake Mode
    // =====================================================

    const video = document.getElementById('cameraVideo');

    if (!video) {
        console.error('Elemen cameraVideo tidak ditemukan.');
        return;
    }

    const $ = (id) => document.getElementById(id);

    // =====================================================
    // PENGATURAN KUALITAS FOTO (HD)
    // =====================================================

    const CAMERA_WIDTH = 1920;
    const CAMERA_HEIGHT = 1080;
    const CAMERA_FPS = 30;
    const CAPTURE_MAX_SIDE = 1920;
    const CAPTURE_QUALITY = 0.92;
    const STORAGE_BUDGET_CHARS = 3400000;

    // =====================================================
    // ELEMENT HTML
    // =====================================================

    const status = $('cameraStatus');
    const placeholder = $('cameraPlaceholder');
    const start = $('startCamera');
    const switchBtn = $('switchCamera');
    const stopBtn = $('stopCamera');
    const startSession = $('startSession');
    const photoCount = $('photoCount');
    const countdownTime = $('countdownTime');
    const frameChoice = $('frameChoice');
    const photoLayout = $('photoLayout');
    const cameraHint = $('cameraHint');
    const progressText = $('progressText');
    const progressBar = $('progressBar');
    const progressLabel = $('progressLabel');
    const photoCounter = $('photoCounter');
    const retakeTargetText = $('retakeTargetText');

    if (!status || !placeholder || !start || !startSession) {
        console.error(
            'Elemen utama kamera tidak ditemukan. Periksa studio.php.'
        );
        return;
    }

    // =====================================================
    // DETEKSI MODE RETAKE
    // =====================================================

    const urlParams = new URLSearchParams(window.location.search);
    const isRetakeMode = urlParams.get('retake') === '1';

    // =====================================================
    // MEMBACA LOCAL STORAGE
    // =====================================================

    function readStorage(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value !== null ? JSON.parse(value) : fallback;
        } catch (error) {
            console.error(`Gagal membaca ${key}:`, error);
            return fallback;
        }
    }

    let shots = readStorage('photockrek_shots', []);
    if (!Array.isArray(shots)) shots = [];

    const savedSettings = readStorage('photockrek_settings', {});

    const retakeIndexRaw = localStorage.getItem(
        'photockrek_retake_index'
    );

    const retakeIndex = retakeIndexRaw !== null
        ? Number(retakeIndexRaw)
        : -1;

    const retakeIsValid =
        isRetakeMode &&
        retakeIndexRaw !== null &&
        Number.isInteger(retakeIndex) &&
        retakeIndex >= 0 &&
        retakeIndex < shots.length;

    const validFrames = [
        'classic', 'pink', 'retro', 'y2k', 'minimal'
    ];

    const validLayouts = [
        'vertical', 'horizontal', 'grid'
    ];

    // =====================================================
    // PENGATURAN KAMERA DAN SESI
    // =====================================================

    let stream = null;
    let facing = 'user';
    let busy = false;
    let sessionId = null;
    let currentFrame = 'classic';
    let currentLayout = 'vertical';

    // =====================================================
    // PENGATURAN AWAL TOMBOL
    // =====================================================

    startSession.textContent = isRetakeMode
        ? 'Ambil Ulang Foto'
        : 'Mulai Sesi';

    // =====================================================
    // MEMPERBARUI PROGRES
    // =====================================================

    function updateProgress() {
        const count = isRetakeMode
            ? shots.length
            : Number(photoCount?.value || 4);

        if (isRetakeMode) {
            if (progressLabel) {
                progressLabel.textContent = 'FOTO YANG DIGANTI';
            }

            if (!retakeIsValid) {
                if (progressText) {
                    progressText.textContent = 'Foto tidak ditemukan';
                }
                if (progressBar) progressBar.style.width = '0%';
                if (photoCounter) photoCounter.textContent = '';
                return;
            }

            if (progressText) {
                progressText.textContent =
                    `Foto ${retakeIndex + 1} dari ${count}`;
            }

            if (progressBar) progressBar.style.width = '100%';

            if (photoCounter) {
                photoCounter.textContent =
                    `RETAKE ${retakeIndex + 1} / ${count}`;
            }

            if (retakeTargetText) {
                retakeTargetText.textContent =
                    `Foto nomor ${retakeIndex + 1} dari ${count}`;
            }

            return;
        }

        if (progressLabel) {
            progressLabel.textContent = 'PROGRES SESI';
        }

        if (progressText) {
            progressText.textContent = `${shots.length} / ${count} foto`;
        }

        if (progressBar) {
            const percentage = count > 0
                ? shots.length / count * 100
                : 0;
            progressBar.style.width = `${percentage}%`;
        }

        if (photoCounter) {
            photoCounter.textContent = shots.length
                ? `PHOTO ${shots.length}`
                : '';
        }
    }

    // =====================================================
    // MENYAMAKAN ARAH PREVIEW DENGAN HASIL FOTO
    // =====================================================

    function updatePreviewMirror() {
        // Kamera depan ditampilkan seperti cermin dan hasil capture
        // juga dibalik. Kamera belakang ditampilkan tanpa mirror.
        video.style.transform = facing === 'user'
            ? 'scaleX(-1)'
            : 'none';
    }

    // =====================================================
    // MEMPERBARUI TAMPILAN KAMERA
    // =====================================================

    function updateCameraUI(active) {
        if (active) {
            placeholder.hidden = true;
            status.textContent = 'Kamera aktif';
            start.textContent = 'Matikan Kamera';

            if (switchBtn) switchBtn.disabled = false;
            if (stopBtn) stopBtn.disabled = false;

            startSession.disabled = isRetakeMode
                ? !retakeIsValid
                : false;

            if (isRetakeMode && retakeIsValid) {
                cameraHint.textContent =
                    `Kamera siap! Sekarang ambil ulang foto nomor ${retakeIndex + 1}.`;
            } else if (isRetakeMode) {
                cameraHint.textContent =
                    'Foto yang ingin diulang tidak ditemukan. Silakan kembali ke halaman hasil foto.';
            } else {
                cameraHint.textContent =
                    'Kamera siap digunakan untuk sesi fotomu.';
            }
        } else {
            placeholder.hidden = false;
            status.textContent = 'Kamera belum diaktifkan';
            start.textContent = 'Aktifkan Kamera';

            if (switchBtn) switchBtn.disabled = true;
            if (stopBtn) stopBtn.disabled = true;

            startSession.disabled = true;

            if (isRetakeMode) {
                cameraHint.textContent =
                    'Aktifkan kamera untuk mengganti foto yang dipilih.';
            } else {
                cameraHint.textContent =
                    'Akses kamera hanya akan diminta setelah menekan tombol Aktifkan Kamera.';
            }
        }
    }

    // =====================================================
    // MEMATIKAN KAMERA
    // =====================================================

    function stopCamera() {
        if (stream) {
            stream.getTracks().forEach((track) => track.stop());
            stream = null;
        }

        video.srcObject = null;
    }

    // =====================================================
    // MENGAKTIFKAN KAMERA (FULL HD)
    // =====================================================

    async function requestStream() {
        try {
            return await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: facing,
                    width: { ideal: CAMERA_WIDTH },
                    height: { ideal: CAMERA_HEIGHT },
                    frameRate: { ideal: CAMERA_FPS }
                },
                audio: false
            });
        } catch (error) {
            if (
                error.name === 'NotAllowedError' ||
                error.name === 'NotFoundError' ||
                error.name === 'SecurityError'
            ) {
                throw error;
            }

            return await navigator.mediaDevices.getUserMedia({
                video: { facingMode: facing },
                audio: false
            });
        }
    }

    async function enableCamera() {
        if (busy) return;

        if (isRetakeMode && !retakeIsValid) return;

        stopCamera();
        updatePreviewMirror();

        if (!navigator.mediaDevices?.getUserMedia) {
            status.textContent = 'Browser tidak mendukung kamera';
            cameraHint.textContent =
                'Gunakan browser modern melalui localhost atau HTTPS.';
            return;
        }

        start.disabled = true;

        try {
            const newStream = await requestStream();
            stream = newStream;
            video.srcObject = stream;

            updatePreviewMirror();
            await video.play();

            const track = stream.getVideoTracks()[0];
            if (track && track.getSettings) {
                const settings = track.getSettings();
                console.info(
                    `PhotoCkrek kamera: ${settings.width}x${settings.height} @ ${settings.frameRate || '?'}fps`
                );
            }

            updateCameraUI(true);
        } catch (error) {
            stopCamera();
            updateCameraUI(false);
            status.textContent = 'Kamera tidak tersedia';

            cameraHint.textContent =
                error.name === 'NotAllowedError'
                    ? 'Izin kamera ditolak. Izinkan kamera melalui pengaturan browser.'
                    : error.name === 'NotFoundError'
                        ? 'Kamera tidak ditemukan.'
                        : 'Kamera sedang digunakan atau tidak dapat diakses.';

            console.error('Camera error:', error);
        } finally {
            start.disabled = false;
        }
    }

    function turnOffCamera() {
        stopCamera();
        updateCameraUI(false);
    }

    // =====================================================
    // VALIDASI RETAKE
    // =====================================================

    if (isRetakeMode && !retakeIsValid) {
        status.textContent = 'Foto tidak ditemukan';
        cameraHint.textContent =
            'Data foto yang ingin diulang tidak tersedia. Kembali ke halaman hasil foto dan pilih foto lagi.';

        startSession.disabled = true;
        start.disabled = true;
    }

    // =====================================================
    // TOMBOL AKTIFKAN / MATIKAN KAMERA
    // =====================================================

    start.addEventListener('click', () => {
        if (stream) {
            turnOffCamera();
        } else {
            enableCamera();
        }
    });

    // =====================================================
    // GANTI KAMERA DEPAN / BELAKANG
    // =====================================================

    if (switchBtn) {
        switchBtn.addEventListener('click', async () => {
            if (!stream || busy) return;

            facing = facing === 'user'
                ? 'environment'
                : 'user';

            await enableCamera();
        });
    }

    if (stopBtn) {
        stopBtn.addEventListener('click', () => {
            if (busy) return;
            turnOffCamera();
        });
    }

    // =====================================================
    // FUNGSI JEDA WAKTU
    // =====================================================

    const wait = (ms) => new Promise((resolve) => {
        setTimeout(resolve, ms);
    });

    // =====================================================
    // HITUNG MUNDUR
    // =====================================================

    async function countdown(seconds) {
        const el = $('countdown');
        if (!el) return;

        for (let number = seconds; number > 0; number--) {
            el.textContent = number;
            el.classList.remove('pop');
            void el.offsetWidth;
            el.classList.add('pop');
            await wait(1000);
        }

        el.textContent = '✦';
        await wait(250);
        el.textContent = '';
    }

    // =====================================================
    // MENGAMBIL FOTO DENGAN AREA YANG SAMA DENGAN PREVIEW
    // =====================================================

    function capture() {
        if (!video.videoWidth || !video.videoHeight) {
            throw new Error(
                'Video kamera belum siap. Coba aktifkan kamera kembali.'
            );
        }

        const sourceWidth = video.videoWidth;
        const sourceHeight = video.videoHeight;
        const stage = document.querySelector('.camera-stage');
        const stageRect = stage?.getBoundingClientRect();

        // Ambil rasio area preview yang benar-benar terlihat di layar.
        // object-fit: cover dan object-position: center pada CSS memakai
        // crop tengah; perhitungan di bawah mengikuti area yang sama.
        const previewWidth = stageRect?.width || 4;
        const previewHeight = stageRect?.height || 3;
        const previewRatio = previewWidth / previewHeight;
        const sourceRatio = sourceWidth / sourceHeight;

        let cropX = 0;
        let cropY = 0;
        let cropWidth = sourceWidth;
        let cropHeight = sourceHeight;

        if (sourceRatio > previewRatio) {
            // Video lebih lebar daripada preview: potong kiri dan kanan.
            cropWidth = sourceHeight * previewRatio;
            cropX = (sourceWidth - cropWidth) / 2;
        } else if (sourceRatio < previewRatio) {
            // Video lebih tinggi daripada preview: potong atas dan bawah.
            cropHeight = sourceWidth / previewRatio;
            cropY = (sourceHeight - cropHeight) / 2;
        }

        // Pertahankan resolusi crop setinggi mungkin, dengan batas sisi
        // terpanjang 1920 px agar ukuran foto tetap terkendali.
        const ratio = Math.min(
            1,
            CAPTURE_MAX_SIDE / Math.max(cropWidth, cropHeight)
        );

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(cropWidth * ratio));
        canvas.height = Math.max(1, Math.round(cropHeight * ratio));

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Canvas foto tidak dapat dibuat.');
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Kamera depan: hasil foto dicerminkan seperti tampilan preview.
        if (facing === 'user') {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
        }

        ctx.drawImage(
            video,
            cropX,
            cropY,
            cropWidth,
            cropHeight,
            0,
            0,
            canvas.width,
            canvas.height
        );

        return canvas.toDataURL('image/jpeg', CAPTURE_QUALITY);
    }

    // =====================================================
    // MENYESUAIKAN UKURAN FOTO DENGAN PENYIMPANAN BROWSER
    // =====================================================

    function totalLength(list) {
        return list.reduce(
            (sum, item) => sum + (
                typeof item === 'string' ? item.length : 0
            ),
            0
        );
    }

    function loadImage(src) {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(
                new Error('Salah satu foto tidak dapat dibaca.')
            );
            image.src = src;
        });
    }

    async function recompress(src, maxSide, quality) {
        const image = await loadImage(src);
        const width = image.naturalWidth || image.width;
        const height = image.naturalHeight || image.height;
        const ratio = Math.min(1, maxSide / Math.max(width, height));

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width * ratio));
        canvas.height = Math.max(1, Math.round(height * ratio));

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Canvas untuk menyesuaikan foto tidak dapat dibuat.');
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

        return canvas.toDataURL('image/jpeg', quality);
    }

    async function fitShotsToStorage(list) {
        if (totalLength(list) <= STORAGE_BUDGET_CHARS) {
            return list;
        }

        const levels = [
            { side: 1600, quality: 0.9 },
            { side: 1440, quality: 0.87 },
            { side: 1280, quality: 0.85 },
            { side: 1024, quality: 0.82 }
        ];

        let best = list;

        for (const level of levels) {
            const next = [];

            for (const item of list) {
                next.push(
                    await recompress(item, level.side, level.quality)
                );
            }

            best = next;

            if (totalLength(next) <= STORAGE_BUDGET_CHARS) {
                break;
            }
        }

        return best;
    }

    // =====================================================
    // EFEK KILATAN KAMERA
    // =====================================================

    function cameraFlash() {
        const stage = document.querySelector('.camera-stage');
        if (!stage) return;

        stage.classList.remove('shutter');
        void stage.offsetWidth;
        stage.classList.add('shutter');

        setTimeout(() => {
            stage.classList.remove('shutter');
        }, 150);
    }

    // =====================================================
    // MENYIMPAN SESI NORMAL KE DATABASE
    // =====================================================

    async function saveSessionToDatabase(frame, layout, count) {
        try {
            const response = await fetch('api/save_session.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    frame: frame,
                    layout: layout,
                    photo_count: count
                })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                return result.session_id || null;
            }
        } catch (error) {
            console.warn(
                'Session metadata was not saved:',
                error
            );
        }

        return null;
    }

    // =====================================================
    // TOMBOL MULAI SESI / RETAKE
    // =====================================================

    startSession.addEventListener('click', async () => {
        if (busy || !stream) return;

        if (isRetakeMode && !retakeIsValid) {
            alert(
                'Foto yang ingin diulang tidak ditemukan. Kembali ke halaman hasil foto.'
            );
            return;
        }

        busy = true;
        startSession.disabled = true;
        if (start) start.disabled = true;
        if (switchBtn) switchBtn.disabled = true;
        if (stopBtn) stopBtn.disabled = true;

        try {
            let count;
            let seconds;
            let indexes = [];

            if (isRetakeMode) {
                shots = readStorage('photockrek_shots', []);

                if (!Array.isArray(shots)) {
                    throw new Error('Data foto sebelumnya tidak valid.');
                }

                if (
                    retakeIndex < 0 ||
                    retakeIndex >= shots.length
                ) {
                    throw new Error('Foto yang ingin diulang tidak ditemukan.');
                }

                count = shots.length;
                seconds = Number(countdownTime?.value || 5);

                currentFrame = validFrames.includes(savedSettings.frame)
                    ? savedSettings.frame
                    : 'classic';

                currentLayout = validLayouts.includes(savedSettings.layout)
                    ? savedSettings.layout
                    : 'vertical';

                indexes = [retakeIndex];
            } else {
                shots = [];
                count = Number(photoCount?.value || 4);
                seconds = Number(countdownTime?.value || 5);

                currentFrame = validFrames.includes(frameChoice?.value)
                    ? frameChoice.value
                    : 'classic';

                currentLayout = validLayouts.includes(photoLayout?.value)
                    ? photoLayout.value
                    : 'vertical';

                indexes = Array.from(
                    { length: count },
                    (_, index) => index
                );

                localStorage.removeItem('photockrek_retake_index');
                localStorage.removeItem('photockrek_final_photo');
            }

            if (!count || count < 1) {
                throw new Error('Jumlah foto tidak valid.');
            }

            if (![3, 5, 10].includes(seconds)) {
                seconds = 5;
            }

            status.textContent = isRetakeMode
                ? 'Mengambil ulang foto...'
                : 'Sesi foto sedang berlangsung...';

            updateProgress();

            // Ambil foto satu per satu setelah countdown.
            for (const index of indexes) {
                if (!stream || !video.srcObject) {
                    throw new Error(
                        'Kamera terputus saat sesi berlangsung.'
                    );
                }

                if (photoCounter) {
                    photoCounter.textContent = isRetakeMode
                        ? `RETAKE FOTO ${index + 1} / ${count}`
                        : `PHOTO ${index + 1} / ${count}`;
                }

                await countdown(seconds);

                const newShot = capture();

                if (isRetakeMode) {
                    shots[index] = newShot;
                } else {
                    shots.push(newShot);
                }

                updateProgress();
                cameraFlash();
                await wait(650);
            }

            // Simpan foto, dengan penyesuaian hanya jika localStorage
            // tidak cukup menampung keseluruhan data foto.
            status.textContent = 'Menyimpan foto HD...';
            const finalShots = await fitShotsToStorage(shots);

            try {
                localStorage.setItem(
                    'photockrek_shots',
                    JSON.stringify(finalShots)
                );
            } catch (storageError) {
                console.error('Storage error:', storageError);
                throw new Error(
                    'Penyimpanan browser penuh. Kurangi jumlah foto atau hapus data situs ini, lalu coba lagi.'
                );
            }

            shots = finalShots;

            // Simpan pengaturan sesi.
            if (isRetakeMode) {
                const preservedSettings = {
                    ...savedSettings,
                    frame: currentFrame,
                    layout: currentLayout
                };

                localStorage.setItem(
                    'photockrek_settings',
                    JSON.stringify(preservedSettings)
                );
            } else {
                sessionId = await saveSessionToDatabase(
                    currentFrame,
                    currentLayout,
                    count
                );

                localStorage.setItem(
                    'photockrek_settings',
                    JSON.stringify({
                        ...savedSettings,
                        frame: currentFrame,
                        layout: currentLayout,
                        sessionId: sessionId
                    })
                );
            }

            localStorage.removeItem('photockrek_retake_index');
            stopCamera();

            status.textContent = isRetakeMode
                ? 'Foto berhasil diganti!'
                : 'Sesi selesai!';

            if (cameraHint) {
                cameraHint.textContent = isRetakeMode
                    ? 'Foto berhasil diperbarui. Kembali ke hasil fotomu...'
                    : 'Semua foto berhasil diambil.';
            }

            window.location.href = 'result.php';
        } catch (error) {
            console.error('Session error:', error);
            status.textContent = 'Sesi foto gagal';

            alert(
                error.message ||
                'Terjadi masalah saat mengambil foto. Silakan coba kembali.'
            );

            busy = false;
            startSession.disabled =
                !stream || (isRetakeMode && !retakeIsValid);

            if (start) start.disabled = false;
            if (switchBtn) switchBtn.disabled = !stream;
            if (stopBtn) stopBtn.disabled = !stream;
        }
    });

    // =====================================================
    // UPDATE PROGRESS AWAL DAN LISTENER
    // =====================================================

    updateProgress();

    if (photoCount && !isRetakeMode) {
        photoCount.addEventListener('change', updateProgress);
    }

    if (isRetakeMode && retakeIsValid) {
        if (retakeTargetText) {
            retakeTargetText.textContent =
                `Foto nomor ${retakeIndex + 1} dari ${shots.length}`;
        }

        startSession.textContent = 'Ambil Ulang Foto';
    }

    // =====================================================
    // MEMATIKAN KAMERA KETIKA HALAMAN DITINGGALKAN
    // =====================================================

    window.addEventListener('pagehide', stopCamera);
})();
