(() => {
    'use strict';

    // =====================================================
    // PHOTOCKREK — RESULT PAGE
    // Renderer mengikuti desain Editor
    // File ini khusus halaman Result; tidak mengirim email.
    // =====================================================

    const canvas = document.getElementById('resultCanvas');
    const list = document.getElementById('shotList');

    if (!canvas || !list) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // =====================================================
    // MENGAMBIL DATA DARI LOCAL STORAGE
    // =====================================================

    let shots = [];
    let savedSettings = {};

    try {
        shots = JSON.parse(localStorage.getItem('photockrek_shots') || '[]');
        savedSettings = JSON.parse(localStorage.getItem('photockrek_settings') || '{}');
    } catch (error) {
        console.error('Data PhotoCkrek tidak dapat dibaca:', error);
    }

    if (!Array.isArray(shots)) shots = [];

    const validFrames = ['classic', 'pink', 'retro', 'y2k', 'minimal'];
    const validLayouts = ['vertical', 'horizontal', 'grid'];

    const state = {
        frame: validFrames.includes(savedSettings.frame) ? savedSettings.frame : 'classic',
        layout: validLayouts.includes(savedSettings.layout) ? savedSettings.layout : 'vertical',
        customBg: null,
        filter: 'none',
        stickers: [],
        caption: ''
    };

    const filters = {
        none: 'none',
        vintage: 'sepia(.55) contrast(.92) saturate(.9)',
        warm: 'sepia(.22) saturate(1.25)',
        bw: 'grayscale(1)',
        pinkfilter: 'sepia(.12) saturate(.9) hue-rotate(300deg)'
    };

    const palettes = {
        classic: '#fffdfb',
        pink: '#f7dce5',
        retro: '#ead9bd',
        y2k: '#e8e2ff',
        minimal: '#faf9f6'
    };

    const frameFonts = {
        classic: 'Georgia, serif',
        pink: 'Arial, sans-serif',
        retro: 'Georgia, serif',
        y2k: 'Arial, sans-serif',
        minimal: 'Arial, sans-serif'
    };

    // =====================================================
    // VALIDASI FOTO
    // =====================================================

    if (!shots.length) {
        const preview = document.querySelector('.result-preview');
        if (preview) {
            preview.innerHTML = '<p class="empty-state">Belum ada foto. <a href="studio.php">Mulai photobooth</a> dulu, ya!</p>';
        }
        return;
    }

    const shotCount = document.getElementById('shotCount');
    if (shotCount) shotCount.textContent = `(${shots.length})`;

    const images = shots.map((src) => {
        const image = new Image();
        image.src = src;
        return image;
    });

    function loadImage(image) {
        return new Promise((resolve, reject) => {
            if (image.complete) {
                if (image.naturalWidth > 0) resolve();
                else reject(new Error('Foto gagal dimuat.'));
                return;
            }

            image.onload = () => resolve();
            image.onerror = () => reject(new Error('Ada foto yang gagal dimuat.'));
        });
    }

    // =====================================================
    // DRAW HELPERS
    // =====================================================

    function roundedRect(context, x, y, width, height, radius) {
        const r = Math.min(radius, width / 2, height / 2);
        context.beginPath();
        context.moveTo(x + r, y);
        context.arcTo(x + width, y, x + width, y + height, r);
        context.arcTo(x + width, y + height, x, y + height, r);
        context.arcTo(x, y + height, x, y, r);
        context.arcTo(x, y, x + width, y, r);
        context.closePath();
    }

    function fillRounded(context, x, y, width, height, radius, color) {
        context.fillStyle = color;
        roundedRect(context, x, y, width, height, radius);
        context.fill();
    }

    function drawImageCover(context, image, x, y, width, height, radius = 5) {
        const imageWidth = image.naturalWidth || image.width;
        const imageHeight = image.naturalHeight || image.height;
        if (!imageWidth || !imageHeight) return;

        const imageRatio = imageWidth / imageHeight;
        const frameRatio = width / height;
        let sourceX = 0;
        let sourceY = 0;
        let sourceWidth = imageWidth;
        let sourceHeight = imageHeight;

        if (imageRatio > frameRatio) {
            sourceWidth = imageHeight * frameRatio;
            sourceX = (imageWidth - sourceWidth) / 2;
        } else {
            sourceHeight = imageWidth / frameRatio;
            sourceY = (imageHeight - sourceHeight) / 2;
        }

        context.save();
        roundedRect(context, x, y, width, height, radius);
        context.clip();
        context.drawImage(
            image,
            sourceX, sourceY, sourceWidth, sourceHeight,
            x, y, width, height
        );
        context.restore();
    }

    function drawStar4(context, x, y, size, fill, stroke) {
        const k = size * .14;
        context.save();
        context.translate(x, y);
        context.beginPath();
        context.moveTo(0, -size);
        context.quadraticCurveTo(k, -k, size, 0);
        context.quadraticCurveTo(k, k, 0, size);
        context.quadraticCurveTo(-k, k, -size, 0);
        context.quadraticCurveTo(-k, -k, 0, -size);
        context.closePath();

        if (fill) {
            context.fillStyle = fill;
            context.fill();
        }
        if (stroke) {
            context.strokeStyle = stroke;
            context.lineWidth = 1;
            context.lineJoin = 'round';
            context.stroke();
        }
        context.restore();
    }

    function drawHeart(context, x, y, size, color) {
        context.save();
        context.translate(x, y);
        context.fillStyle = color;
        context.beginPath();
        context.moveTo(0, size * .9);
        context.bezierCurveTo(-size * 1.3, -size * .1, -size * .7, -size * 1.0, 0, -size * .35);
        context.bezierCurveTo(size * .7, -size * 1.0, size * 1.3, -size * .1, 0, size * .9);
        context.closePath();
        context.fill();
        context.restore();
    }

    function drawBow(context, cx, cy, color, knotColor) {
        context.save();
        context.fillStyle = color;
        context.beginPath();
        context.ellipse(cx - 8, cy, 8, 4.8, -.35, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.ellipse(cx + 8, cy, 8, 4.8, .35, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = color;
        context.lineWidth = 2.2;
        context.lineCap = 'round';
        context.beginPath();
        context.moveTo(cx - 1.5, cy + 3);
        context.lineTo(cx - 5, cy + 9);
        context.moveTo(cx + 1.5, cy + 3);
        context.lineTo(cx + 5, cy + 9);
        context.stroke();
        context.fillStyle = knotColor;
        context.beginPath();
        context.arc(cx, cy, 3.4, 0, Math.PI * 2);
        context.fill();
        context.restore();
    }

    function drawScallopBorder(width, height, r, color) {
        const cols = Math.max(1, Math.round(width / (r * 2)));
        const rows = Math.max(1, Math.round(height / (r * 2)));
        const stepX = width / cols;
        const stepY = height / rows;

        ctx.save();
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, r);
        ctx.fillRect(0, height - r, width, r);
        ctx.fillRect(0, 0, r, height);
        ctx.fillRect(width - r, 0, r, height);

        for (let i = 0; i < cols; i++) {
            const cx = i * stepX + stepX / 2;
            ctx.beginPath();
            ctx.arc(cx, r, stepX / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx, height - r, stepX / 2, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let j = 0; j < rows; j++) {
            const cy = j * stepY + stepY / 2;
            ctx.beginPath();
            ctx.arc(r, cy, stepY / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(width - r, cy, stepY / 2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    function seededRandom(seed) {
        let value = seed % 2147483647;
        if (value <= 0) value += 2147483646;
        return () => {
            value = (value * 16807) % 2147483647;
            return (value - 1) / 2147483646;
        };
    }

    function setLetterSpacing(context, value) {
        if ('letterSpacing' in context) context.letterSpacing = value;
    }

    function dateStamp() {
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        const now = new Date();
        return `${months[now.getMonth()]} ${String(now.getDate()).padStart(2, '0')} '${String(now.getFullYear()).slice(-2)}`;
    }

    // =====================================================
    // BACKGROUND FRAME
    // =====================================================

    function drawFrameBackground(width, height) {
        const baseColor = state.customBg || palettes[state.frame] || palettes.classic;
        const gradient = ctx.createLinearGradient(0, 0, width, height);

        if (!state.customBg) {
            if (state.frame === 'pink') {
                gradient.addColorStop(0, '#fff7fa');
                gradient.addColorStop(.45, '#fde7ef');
                gradient.addColorStop(1, '#f6cddb');
            } else if (state.frame === 'y2k') {
                gradient.addColorStop(0, '#f9f6ff');
                gradient.addColorStop(.35, '#ebe4ff');
                gradient.addColorStop(.7, '#dfe8ff');
                gradient.addColorStop(1, '#eed9ff');
            } else if (state.frame === 'retro') {
                gradient.addColorStop(0, '#f6ecd9');
                gradient.addColorStop(.5, '#ebd9bb');
                gradient.addColorStop(1, '#d8bf99');
            } else if (state.frame === 'classic') {
                gradient.addColorStop(0, '#fffefc');
                gradient.addColorStop(.6, '#fbf7f2');
                gradient.addColorStop(1, '#f3ece4');
            } else {
                gradient.addColorStop(0, '#fffefa');
                gradient.addColorStop(1, '#f2f0eb');
            }
        } else {
            gradient.addColorStop(0, baseColor);
            gradient.addColorStop(1, baseColor);
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        if (state.customBg) return;

        if (state.frame === 'classic' || state.frame === 'retro') {
            const vignette = ctx.createRadialGradient(
                width / 2, height / 2, Math.min(width, height) * .35,
                width / 2, height / 2, Math.max(width, height) * .8
            );
            vignette.addColorStop(0, 'rgba(0,0,0,0)');
            vignette.addColorStop(1, state.frame === 'retro'
                ? 'rgba(80,55,30,.17)'
                : 'rgba(110,80,60,.07)'
            );
            ctx.fillStyle = vignette;
            ctx.fillRect(0, 0, width, height);
        }

        if (state.frame !== 'minimal' && state.frame !== 'retro') {
            ctx.save();
            ctx.globalAlpha = .12;
            ctx.fillStyle = state.frame === 'y2k' ? '#9d8bd7' : '#c58c9e';
            for (let x = 18; x < width; x += 24) {
                for (let y = 18; y < height; y += 24) {
                    ctx.beginPath();
                    ctx.arc(x, y, 1, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            ctx.restore();
        }

        if (state.frame === 'retro') {
            const random = seededRandom(20260);
            const count = Math.min(2600, Math.floor((width * height) / 110));
            ctx.save();
            for (let i = 0; i < count; i++) {
                ctx.globalAlpha = .05 + random() * .09;
                ctx.fillStyle = random() > .5 ? '#6d5438' : '#fff6e4';
                ctx.fillRect(random() * width, random() * height, 1.2, 1.2);
            }
            ctx.restore();
        }
    }

    // =====================================================
    // FRAME DECORATION
    // =====================================================

    function drawFrameDecoration(width, height, pad) {
        ctx.save();
        const footerTop = height - 105;

        if (state.frame === 'classic') {
            ctx.strokeStyle = '#e2d6cb';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(10, 10, width - 20, height - 20);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.strokeRect(14, 14, width - 28, height - 28);

            const corners = [
                [10, 10, 1, 1],
                [width - 10, 10, -1, 1],
                [10, height - 10, 1, -1],
                [width - 10, height - 10, -1, -1]
            ];
            ctx.strokeStyle = '#b58a96';
            ctx.fillStyle = '#b58a96';
            ctx.lineWidth = 1.6;
            ctx.lineCap = 'round';
            corners.forEach(([x, y, dx, dy]) => {
                ctx.beginPath();
                ctx.moveTo(x + dx * 20, y);
                ctx.lineTo(x, y);
                ctx.lineTo(x, y + dy * 20);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(x + dx * 6, y + dy * 6, 1.8, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        if (state.frame === 'pink') {
            drawScallopBorder(width, height, 7, '#f4bfd0');
            ctx.strokeStyle = '#e79fb7';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([3, 3]);
            ctx.strokeRect(19, 19, width - 38, height - 38);
            ctx.setLineDash([]);
            fillRounded(ctx, width / 2 - 24, 3, 48, 22, 11, '#fff8fa');
            drawBow(ctx, width / 2, 12, '#e58aa8', '#d0668a');
            drawHeart(ctx, 34, footerTop + 22, 5, '#e08fab');
            drawHeart(ctx, width - 34, footerTop + 22, 5, '#e08fab');
            drawHeart(ctx, 34, footerTop + 63, 3.5, '#eaa7bd');
            drawHeart(ctx, width - 34, footerTop + 63, 3.5, '#eaa7bd');
        }

        if (state.frame === 'retro') {
            ctx.fillStyle = '#4b3a2b';
            ctx.fillRect(0, 0, 24, height);
            ctx.fillRect(width - 24, 0, 24, height);
            ctx.strokeStyle = '#6d5740';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(24.5, 0);
            ctx.lineTo(24.5, height);
            ctx.moveTo(width - 24.5, 0);
            ctx.lineTo(width - 24.5, height);
            ctx.stroke();
            for (let y = 14; y < height - 14; y += 22) {
                fillRounded(ctx, 8, y, 8, 12, 2, '#f1e3c9');
                fillRounded(ctx, width - 16, y, 8, 12, 2, '#f1e3c9');
            }
            ctx.strokeStyle = '#8d7153';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(24, 10);
            ctx.lineTo(width - 24, 10);
            ctx.moveTo(24, height - 10);
            ctx.lineTo(width - 24, height - 10);
            ctx.stroke();
            ctx.strokeStyle = '#c2a47d';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(34, height - 115);
            ctx.lineTo(width - 34, height - 115);
            ctx.stroke();
        }

        if (state.frame === 'y2k') {
            const holo = ctx.createLinearGradient(0, 0, width, height);
            holo.addColorStop(0, '#ffb3d9');
            holo.addColorStop(.25, '#c9b8ff');
            holo.addColorStop(.5, '#a9e4ff');
            holo.addColorStop(.75, '#c9b8ff');
            holo.addColorStop(1, '#ffb3d9');
            ctx.strokeStyle = holo;
            ctx.lineWidth = 5;
            ctx.strokeRect(8, 8, width - 16, height - 16);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(13.5, 13.5, width - 27, height - 27);
            drawStar4(ctx, 18, 18, 9, '#ffffff', '#9b86d8');
            drawStar4(ctx, width - 18, 18, 9, '#ffffff', '#9b86d8');
            drawStar4(ctx, 18, height - 18, 9, '#ffffff', '#9b86d8');
            drawStar4(ctx, width - 18, height - 18, 9, '#ffffff', '#9b86d8');
            drawStar4(ctx, 36, footerTop + 20, 5, '#8d78d0');
            drawStar4(ctx, width - 36, footerTop + 20, 5, '#8d78d0');
            drawStar4(ctx, 44, footerTop + 64, 3.5, '#b3a3e6');
            drawStar4(ctx, width - 44, footerTop + 64, 3.5, '#b3a3e6');
        }

        if (state.frame === 'minimal') {
            ctx.strokeStyle = '#dedbd4';
            ctx.lineWidth = 1;
            ctx.strokeRect(12, 12, width - 24, height - 24);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.strokeRect(17, 17, width - 34, height - 34);
            ctx.fillStyle = '#b99a8d';
            ctx.fillRect(25, 25, 34, 3);
            ctx.fillStyle = '#d2c5bb';
            ctx.fillRect(width - 59, 25, 34, 3);
            ctx.strokeStyle = '#c9bfb6';
            ctx.lineWidth = 1;
            [[25, height - 25], [width - 25, height - 25]].forEach(([x, y]) => {
                ctx.beginPath();
                ctx.moveTo(x - 4, y);
                ctx.lineTo(x + 4, y);
                ctx.moveTo(x, y - 4);
                ctx.lineTo(x, y + 4);
                ctx.stroke();
            });
        }

        ctx.restore();
    }

    // =====================================================
    // FOOTER
    // =====================================================

    function drawFooter(width, height) {
        const footerTop = height - 105;
        const centerX = width / 2;
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (state.frame === 'classic') {
            ctx.save();
            ctx.fillStyle = '#292522';
            ctx.font = `bold 20px ${frameFonts.classic}`;
            setLetterSpacing(ctx, '4px');
            ctx.fillText('PHOTOCKREK', centerX + 2, footerTop + 27);
            ctx.restore();
            ctx.strokeStyle = '#d7c5bb';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(centerX - 72, footerTop + 47);
            ctx.lineTo(centerX - 10, footerTop + 47);
            ctx.moveTo(centerX + 10, footerTop + 47);
            ctx.lineTo(centerX + 72, footerTop + 47);
            ctx.stroke();
            ctx.fillStyle = '#b58a96';
            ctx.beginPath();
            ctx.moveTo(centerX, footerTop + 43);
            ctx.lineTo(centerX + 4, footerTop + 47);
            ctx.lineTo(centerX, footerTop + 51);
            ctx.lineTo(centerX - 4, footerTop + 47);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#776c67';
            ctx.font = 'italic 13px Georgia, serif';
            ctx.fillText(state.caption || 'hal kecil, hari yang indah...', centerX, footerTop + 68);
        } else if (state.frame === 'pink') {
            const pill = ctx.createLinearGradient(0, footerTop + 8, 0, footerTop + 38);
            pill.addColorStop(0, '#ffffff');
            pill.addColorStop(1, '#ffeef3');
            fillRounded(ctx, centerX - 108, footerTop + 8, 216, 30, 15, pill);
            ctx.strokeStyle = '#f0bccd';
            ctx.lineWidth = 1;
            roundedRect(ctx, centerX - 108, footerTop + 8, 216, 30, 15);
            ctx.stroke();
            ctx.save();
            ctx.fillStyle = '#a85f78';
            ctx.font = 'bold 14px Arial';
            setLetterSpacing(ctx, '2px');
            ctx.fillText('PHOTOCKREK', centerX + 1, footerTop + 24);
            const textWidth = ctx.measureText('PHOTOCKREK').width;
            ctx.restore();
            drawHeart(ctx, centerX - textWidth / 2 - 15, footerTop + 23, 4.5, '#d9849f');
            drawHeart(ctx, centerX + textWidth / 2 + 15, footerTop + 23, 4.5, '#d9849f');
            ctx.fillStyle = '#875d6a';
            ctx.font = '12px Arial';
            ctx.fillText(state.caption || 'little moments, big love', centerX, footerTop + 62);
        } else if (state.frame === 'retro') {
            ctx.save();
            ctx.fillStyle = '#604b37';
            ctx.font = 'bold 19px Georgia, serif';
            setLetterSpacing(ctx, '2px');
            ctx.fillText('PHOTOCKREK', centerX + 1, footerTop + 27);
            ctx.restore();
            ctx.fillStyle = '#80664b';
            ctx.font = '10px Georgia, serif';
            ctx.fillText('ANALOG MEMORY  •  NO. 01', centerX, footerTop + 48);
            ctx.font = 'italic 13px Georgia, serif';
            ctx.fillText(state.caption || 'a moment to remember', centerX, footerTop + 70);
            ctx.save();
            ctx.textAlign = 'right';
            ctx.globalAlpha = .85;
            ctx.fillStyle = '#d9822b';
            ctx.font = "bold 10px 'Courier New', monospace";
            ctx.fillText(dateStamp(), width - 34, footerTop + 88);
            ctx.restore();
        } else if (state.frame === 'y2k') {
            const pill = ctx.createLinearGradient(0, footerTop + 8, 0, footerTop + 40);
            pill.addColorStop(0, '#ffffff');
            pill.addColorStop(1, '#f0eaff');
            fillRounded(ctx, centerX - 112, footerTop + 8, 224, 32, 16, pill);
            const holoStroke = ctx.createLinearGradient(centerX - 112, 0, centerX + 112, 0);
            holoStroke.addColorStop(0, '#ffb3d9');
            holoStroke.addColorStop(.5, '#a9e4ff');
            holoStroke.addColorStop(1, '#c9b8ff');
            ctx.strokeStyle = holoStroke;
            ctx.lineWidth = 1.8;
            roundedRect(ctx, centerX - 112, footerTop + 8, 224, 32, 16);
            ctx.stroke();
            ctx.save();
            ctx.fillStyle = '#7965bd';
            ctx.font = 'bold 15px Arial';
            setLetterSpacing(ctx, '2px');
            ctx.fillText('PHOTOCKREK', centerX + 1, footerTop + 24);
            const textWidth = ctx.measureText('PHOTOCKREK').width;
            ctx.restore();
            drawStar4(ctx, centerX - textWidth / 2 - 15, footerTop + 24, 5.5, '#8d78d0');
            drawStar4(ctx, centerX + textWidth / 2 + 15, footerTop + 24, 5.5, '#8d78d0');
            ctx.fillStyle = '#685b9c';
            ctx.font = '12px Arial';
            ctx.fillText(state.caption || 'made of little memories', centerX, footerTop + 64);
        } else {
            ctx.save();
            ctx.fillStyle = '#282725';
            ctx.font = 'bold 16px Arial';
            setLetterSpacing(ctx, '5px');
            ctx.fillText('PHOTOCKREK', centerX + 2.5, footerTop + 28);
            ctx.restore();
            ctx.fillStyle = '#9b8f87';
            ctx.fillRect(centerX - 22, footerTop + 48, 44, 1);
            ctx.fillStyle = '#68615c';
            ctx.font = '12px Arial';
            ctx.fillText(state.caption || 'little things, lovely days.', centerX, footerTop + 68);
        }

        ctx.restore();
    }

    // =====================================================
    // PHOTO CARD STYLE
    // =====================================================

    function photoRadius() {
        if (state.frame === 'minimal') return 2;
        if (state.frame === 'retro') return 3;
        return 5;
    }

    function photoShadow() {
        switch (state.frame) {
            case 'retro': return '#6d543833';
            case 'pink': return '#c9728f2e';
            case 'y2k': return '#7a63c138';
            case 'minimal': return '#2a26221a';
            default: return '#493b351f';
        }
    }

    function photoBacking() {
        switch (state.frame) {
            case 'retro': return '#fffaf0';
            case 'pink': return '#fffafc';
            default: return '#ffffff';
        }
    }

    function photoOutline() {
        switch (state.frame) {
            case 'pink': return '#f4c6d4';
            case 'classic': return '#eadfd6';
            case 'y2k': return '#d9cffa';
            case 'retro': return '#d9c6a4';
            default: return null;
        }
    }

    // =====================================================
    // RENDER CANVAS
    // =====================================================

    function render() {
        if (!images.length) {
            canvas.width = 520;
            canvas.height = 220;
            drawFrameBackground(canvas.width, canvas.height);
            ctx.fillStyle = '#766a65';
            ctx.textAlign = 'center';
            ctx.font = '16px Arial';
            ctx.fillText('Belum ada foto untuk diedit.', canvas.width / 2, 105);
            return;
        }

        if (images.some((image) => !image.complete || image.naturalWidth === 0)) return;

        const photoWidth = 270;
        const photoHeight = 190;
        const gap = 12;
        const pad = 28;
        const footerHeight = 105;

        const columns = state.layout === 'horizontal'
            ? images.length
            : state.layout === 'grid' ? 2 : 1;

        const rows = state.layout === 'horizontal'
            ? 1
            : state.layout === 'grid'
                ? Math.ceil(images.length / 2)
                : images.length;

        const contentWidth = columns * photoWidth + (columns - 1) * gap;
        const contentHeight = rows * photoHeight + (rows - 1) * gap;
        const outputWidth = contentWidth + pad * 2;
        const outputHeight = contentHeight + pad * 2 + footerHeight;

        // Result.js hanya menampilkan pratinjau pada ukuran desain normal.
        canvas.width = outputWidth;
        canvas.height = outputHeight;

        drawFrameBackground(outputWidth, outputHeight);

        const radius = photoRadius();
        const backingRadius = state.frame === 'minimal' ? 2 : state.frame === 'retro' ? 4 : 8;

        images.forEach((image, index) => {
            const x = pad + (index % columns) * (photoWidth + gap);
            const y = pad + Math.floor(index / columns) * (photoHeight + gap);

            ctx.save();
            ctx.shadowColor = photoShadow();
            ctx.shadowBlur = state.frame === 'y2k' ? 13 : 9;
            ctx.shadowOffsetY = 3;
            fillRounded(ctx, x - 3, y - 3, photoWidth + 6, photoHeight + 6, backingRadius, photoBacking());
            ctx.restore();

            const outline = photoOutline();
            if (outline) {
                ctx.save();
                ctx.strokeStyle = outline;
                ctx.lineWidth = 1;
                roundedRect(ctx, x - 3, y - 3, photoWidth + 6, photoHeight + 6, backingRadius);
                ctx.stroke();
                ctx.restore();
            }

            ctx.save();
            ctx.filter = filters[state.filter] || 'none';
            drawImageCover(ctx, image, x, y, photoWidth, photoHeight, radius);
            ctx.restore();

            ctx.save();
            if (state.frame === 'y2k') {
                const photoHolo = ctx.createLinearGradient(x, y, x + photoWidth, y + photoHeight);
                photoHolo.addColorStop(0, '#ffc2e0');
                photoHolo.addColorStop(.5, '#cdbfff');
                photoHolo.addColorStop(1, '#bfe8ff');
                ctx.strokeStyle = photoHolo;
                ctx.lineWidth = 2;
            } else if (state.frame === 'retro') {
                ctx.strokeStyle = '#a58a68';
                ctx.lineWidth = 1.5;
            } else if (state.frame === 'pink') {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5;
            } else {
                ctx.strokeStyle = '#ffffffaa';
                ctx.lineWidth = 1;
            }
            roundedRect(ctx, x, y, photoWidth, photoHeight, radius);
            ctx.stroke();
            ctx.restore();
        });

        drawFooter(outputWidth, outputHeight);
        drawFrameDecoration(outputWidth, outputHeight, pad);

        state.stickers.forEach((sticker) => {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = '27px Arial';
            ctx.fillStyle = state.frame === 'retro'
                ? '#8d6746'
                : state.frame === 'y2k' ? '#806bc5' : '#bd7890';
            ctx.fillText(sticker.char, sticker.x, sticker.y);
            ctx.restore();
        });
    }

    // =====================================================
    // DOWNLOAD FOTO INDIVIDUAL
    // Mengunduh data foto asli dari localStorage tanpa render ulang.
    // =====================================================

    function downloadOriginalPhoto(dataUrl, index) {
        const match = /^data:([^;,]+)?(;base64)?,([\s\S]*)$/.exec(dataUrl);

        if (!match) {
            throw new Error('Format data foto tidak dikenali.');
        }

        const mimeType = match[1] || 'image/jpeg';
        let blob;

        if (match[2]) {
            const binary = atob(match[3]);
            const bytes = new Uint8Array(binary.length);

            for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
            }

            blob = new Blob([bytes], { type: mimeType });
        } else {
            blob = new Blob(
                [decodeURIComponent(match[3])],
                { type: mimeType }
            );
        }

        const extensionMap = {
            'image/jpeg': 'jpg',
            'image/jpg': 'jpg',
            'image/png': 'png',
            'image/webp': 'webp',
            'image/gif': 'gif'
        };

        const extension = extensionMap[mimeType.toLowerCase()] || 'jpg';
        const fileName = `PhotoCkrek-Photo-${String(index + 1).padStart(2, '0')}.${extension}`;
        const objectUrl = URL.createObjectURL(blob);
        const downloadLink = document.createElement('a');

        downloadLink.href = objectUrl;
        downloadLink.download = fileName;
        downloadLink.style.display = 'none';
        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();

        // Beri waktu browser memulai unduhan sebelum URL dilepas.
        window.setTimeout(() => {
            URL.revokeObjectURL(objectUrl);
        }, 1500);
    }

    // =====================================================
    // MENAMPILKAN DAFTAR FOTO, DOWNLOAD, DAN RETAKE
    // =====================================================

    shots.forEach((src, index) => {
        const card = document.createElement('div');
        card.className = 'shot-card';

        const imageWrap = document.createElement('div');
        imageWrap.className = 'shot-image-wrap';

        const img = document.createElement('img');
        img.src = src;
        img.alt = `Hasil foto ${index + 1}`;
        img.loading = 'lazy';
        img.decoding = 'async';

        // Tombol unduh berada di pojok kanan atas foto.
        const downloadBtn = document.createElement('button');
        downloadBtn.type = 'button';
        downloadBtn.className = 'shot-download-btn';
        downloadBtn.title = `Unduh Photo ${index + 1}`;
        downloadBtn.setAttribute('aria-label', `Unduh foto nomor ${index + 1}`);
        downloadBtn.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
        `;

        downloadBtn.addEventListener('click', () => {
            try {
                downloadOriginalPhoto(src, index);
            } catch (error) {
                console.error(`Foto ${index + 1} gagal diunduh:`, error);
                alert('Foto belum berhasil diunduh. Silakan coba lagi.');
            }
        });

        const label = document.createElement('span');
        label.textContent = `Photo ${index + 1}`;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-small btn-outline';
        btn.textContent = 'Ambil Ulang';

        btn.addEventListener('click', () => {
            try {
                localStorage.setItem('photockrek_retake_index', String(index));
                location.href = 'studio.php?retake=1';
            } catch (error) {
                console.error('Tidak dapat menyimpan pilihan foto:', error);
                alert('Tidak dapat memulai retake. Periksa penyimpanan browser.');
            }
        });

        imageWrap.append(img, downloadBtn);
        card.append(imageWrap, label, btn);
        list.append(card);
    });

    // Mengambil ulang seluruh foto
    document.getElementById('retakeAll')?.addEventListener('click', () => {
        location.href = 'studio.php';
    });

    // =====================================================
    // MULAI RENDER SETELAH FOTO SELESAI DIMUAT
    // =====================================================

    Promise.all(images.map(loadImage))
        .then(() => render())
        .catch((error) => {
            console.error('Gagal menampilkan hasil foto:', error);
            const preview = document.querySelector('.result-preview');
            if (preview) {
                const message = document.createElement('p');
                message.className = 'empty-state';
                message.textContent = 'Ada foto yang gagal dimuat. Silakan ambil ulang foto.';
                preview.append(message);
            }
        });
})();
