(() => {

    'use strict';

    // Lampiran email: JPEG HD yang sama dengan hasil Download, maksimal 10 MB.



    const canvas = document.getElementById('photoCanvas');

    if (!canvas) return;



    const previewCtx = canvas.getContext('2d');
    if (!previewCtx) return;

    // Context aktif dapat diarahkan ke Canvas preview atau ekspor HD.
    let ctx = previewCtx;
    let renderScale = 1;

    // =====================================================
    // PENGATURAN EKSPOR HD
    // =====================================================

    const EXPORT = {
        scale: 4,
        maxPixels: 14000000,
        maxSide: 8192,
        downloadQuality: 0.95,
        emailMaxBytes: 10 * 1024 * 1024
    };

    // Ukuran desain dalam koordinat logis.
    let logicalCanvasWidth = 520;
    let logicalCanvasHeight = 220;

    // Mengambil foto dan pengaturan dari localStorage.

    let shots = [];

    let savedSettings = {};



    try {

        shots = JSON.parse(localStorage.getItem('photockrek_shots') || '[]');

        savedSettings = JSON.parse(localStorage.getItem('photockrek_settings') || '{}');

    } catch (error) {

        console.error('Data PhotoCkrek tidak dapat dibaca:', error);

    }



    if (!Array.isArray(shots)) shots = [];



    const state = {

        frame: savedSettings.frame || 'classic',

        layout: savedSettings.layout || 'vertical',

        customBg: null,

        filter: 'none',

        // Penyesuaian gambar. Nilai 100 adalah kondisi normal.
        brightness: 100,
        contrast: 100,
        saturation: 100,
        temperature: 0,
        mirrored: false,

        stickers: [],

        caption: ''

    };



    const frameSelect = document.getElementById('editFrame');

    const layoutSelect = document.getElementById('editLayout');

    const captionInput = document.getElementById('captionText');

    // Kontrol penyesuaian foto.
    const brightnessInput = document.getElementById('brightnessControl');
    const contrastInput = document.getElementById('contrastControl');
    const saturationInput = document.getElementById('saturationControl');
    const temperatureInput = document.getElementById('temperatureControl');
    const flipMirrorButton = document.getElementById('flipMirror');

    const brightnessValue = document.getElementById('brightnessValue');
    const contrastValue = document.getElementById('contrastValue');
    const saturationValue = document.getElementById('saturationValue');
    const temperatureValue = document.getElementById('temperatureValue');

    const modal = document.getElementById('emailModal');

    const emailForm = document.getElementById('emailForm');



    const images = shots.map((src) => {

        const image = new Image();

        image.src = src;

        return image;

    });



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



    function drawSparkle(context, x, y, size, color) {

        context.save();



        context.translate(x, y);

        context.strokeStyle = color;

        context.lineWidth = Math.max(1.5, size * .12);

        context.lineCap = 'round';



        context.beginPath();

        context.moveTo(0, -size);

        context.lineTo(0, size);

        context.moveTo(-size, 0);

        context.lineTo(size, 0);

        context.stroke();



        context.restore();

    }



    // Bintang 4 sudut (melengkung) untuk gaya Y2K.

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



    // Hati vektor (tidak bergantung pada font).

    function drawHeart(context, x, y, size, color) {

        context.save();



        context.translate(x, y);

        context.fillStyle = color;



        context.beginPath();

        context.moveTo(0, size * .9);

        context.bezierCurveTo(

            -size * 1.3, -size * .1,

            -size * .7, -size * 1.0,

            0, -size * .35

        );

        context.bezierCurveTo(

            size * .7, -size * 1.0,

            size * 1.3, -size * .1,

            0, size * .9

        );

        context.closePath();

        context.fill();



        context.restore();

    }



    // Pita kecil untuk frame pink.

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



    // Tepi bergelombang (scallop) untuk frame pink.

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



    // Random yang konsisten (supaya grain tidak berkedip tiap render).

    function seededRandom(seed) {

        let value = seed % 2147483647;

        if (value <= 0) value += 2147483646;



        return () => {

            value = (value * 16807) % 2147483647;

            return (value - 1) / 2147483646;

        };

    }



    function setLetterSpacing(context, value) {

        if ('letterSpacing' in context) {

            context.letterSpacing = value;

        }

    }



    function dateStamp() {

        const months = [

            'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',

            'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'

        ];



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



        // Vignette halus seperti kertas lama / foto cetak.

        if (state.frame === 'classic' || state.frame === 'retro') {

            const vignette = ctx.createRadialGradient(

                width / 2, height / 2, Math.min(width, height) * .35,

                width / 2, height / 2, Math.max(width, height) * .8

            );



            vignette.addColorStop(0, 'rgba(0,0,0,0)');

            vignette.addColorStop(

                1,

                state.frame === 'retro'

                    ? 'rgba(80,55,30,.17)'

                    : 'rgba(110,80,60,.07)'

            );



            ctx.fillStyle = vignette;

            ctx.fillRect(0, 0, width, height);

        }



        // Tekstur titik halus.

        if (state.frame !== 'minimal' && state.frame !== 'retro') {

            ctx.save();



            ctx.globalAlpha = .12;



            ctx.fillStyle = state.frame === 'y2k'

                ? '#9d8bd7'

                : '#c58c9e';



            for (let x = 18; x < width; x += 24) {

                for (let y = 18; y < height; y += 24) {

                    ctx.beginPath();

                    ctx.arc(x, y, 1, 0, Math.PI * 2);

                    ctx.fill();

                }

            }



            ctx.restore();

        }



        // Grain film untuk frame retro.

        if (state.frame === 'retro') {

            const random = seededRandom(20260);

            const count = Math.min(2600, Math.floor((width * height) / 110));



            ctx.save();



            for (let i = 0; i < count; i++) {

                ctx.globalAlpha = .05 + random() * .09;

                ctx.fillStyle = random() > .5 ? '#6d5438' : '#fff6e4';



                ctx.fillRect(

                    random() * width,

                    random() * height,

                    1.2,

                    1.2

                );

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



        // CLASSIC — Elegant minimalist.

        if (state.frame === 'classic') {

            ctx.strokeStyle = '#e2d6cb';

            ctx.lineWidth = 1.5;

            ctx.strokeRect(10, 10, width - 20, height - 20);



            ctx.strokeStyle = '#ffffff';

            ctx.lineWidth = 1;

            ctx.strokeRect(14, 14, width - 28, height - 28);



            // Ornamen sudut rose-gold.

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



        // PINK — Soft coquette aesthetic.

        if (state.frame === 'pink') {

            drawScallopBorder(width, height, 7, '#f4bfd0');



            // Jahitan putus-putus.

            ctx.strokeStyle = '#e79fb7';

            ctx.lineWidth = 1.2;

            ctx.setLineDash([3, 3]);

            ctx.strokeRect(19, 19, width - 38, height - 38);

            ctx.setLineDash([]);



            // Pita di tengah atas.

            fillRounded(ctx, width / 2 - 24, 3, 48, 22, 11, '#fff8fa');

            drawBow(ctx, width / 2, 12, '#e58aa8', '#d0668a');



            // Hati kecil dekoratif di area footer.

            drawHeart(ctx, 34, footerTop + 22, 5, '#e08fab');

            drawHeart(ctx, width - 34, footerTop + 22, 5, '#e08fab');

            drawHeart(ctx, 34, footerTop + 63, 3.5, '#eaa7bd');

            drawHeart(ctx, width - 34, footerTop + 63, 3.5, '#eaa7bd');

        }



        // RETRO — Analog film.

        if (state.frame === 'retro') {

            // Rel film kiri & kanan.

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



            // Lubang sprocket.

            for (let y = 14; y < height - 14; y += 22) {

                fillRounded(ctx, 8, y, 8, 12, 2, '#f1e3c9');

                fillRounded(ctx, width - 16, y, 8, 12, 2, '#f1e3c9');

            }



            // Garis tepi atas & bawah.

            ctx.strokeStyle = '#8d7153';

            ctx.lineWidth = 1.5;



            ctx.beginPath();

            ctx.moveTo(24, 10);

            ctx.lineTo(width - 24, 10);

            ctx.moveTo(24, height - 10);

            ctx.lineTo(width - 24, height - 10);

            ctx.stroke();



            // Garis aksen film.

            ctx.strokeStyle = '#c2a47d';

            ctx.lineWidth = 1;



            ctx.beginPath();

            ctx.moveTo(34, height - 115);

            ctx.lineTo(width - 34, height - 115);

            ctx.stroke();

        }



        // Y2K — Lavender dreamy.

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



            // Bintang di empat sudut.

            drawStar4(ctx, 18, 18, 9, '#ffffff', '#9b86d8');

            drawStar4(ctx, width - 18, 18, 9, '#ffffff', '#9b86d8');

            drawStar4(ctx, 18, height - 18, 9, '#ffffff', '#9b86d8');

            drawStar4(ctx, width - 18, height - 18, 9, '#ffffff', '#9b86d8');



            // Bintang kecil di area footer.

            drawStar4(ctx, 36, footerTop + 20, 5, '#8d78d0');

            drawStar4(ctx, width - 36, footerTop + 20, 5, '#8d78d0');

            drawStar4(ctx, 44, footerTop + 64, 3.5, '#b3a3e6');

            drawStar4(ctx, width - 44, footerTop + 64, 3.5, '#b3a3e6');

        }



        // MINIMAL — Clean premium.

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



            // Tanda crop kecil di bawah.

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



            // Pemisah garis + berlian.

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



            ctx.fillText(

                state.caption || 'hal kecil, hari yang indah...',

                centerX,

                footerTop + 68

            );



        } else if (state.frame === 'pink') {

            const pill = ctx.createLinearGradient(

                0, footerTop + 8,

                0, footerTop + 38

            );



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



            ctx.fillText(

                state.caption || 'little moments, big love',

                centerX,

                footerTop + 62

            );



        } else if (state.frame === 'retro') {

            ctx.save();



            ctx.fillStyle = '#604b37';

            ctx.font = 'bold 19px Georgia, serif';

            setLetterSpacing(ctx, '2px');



            ctx.fillText('PHOTOCKREK', centerX + 1, footerTop + 27);



            ctx.restore();



            ctx.fillStyle = '#80664b';

            ctx.font = '10px Georgia, serif';



            ctx.fillText(

                'ANALOG MEMORY  •  NO. 01',

                centerX,

                footerTop + 48

            );



            ctx.font = 'italic 13px Georgia, serif';



            ctx.fillText(

                state.caption || 'a moment to remember',

                centerX,

                footerTop + 70

            );



            // Stempel tanggal ala kamera analog.

            ctx.save();



            ctx.textAlign = 'right';

            ctx.globalAlpha = .85;

            ctx.fillStyle = '#d9822b';

            ctx.font = "bold 10px 'Courier New', monospace";



            ctx.fillText(dateStamp(), width - 34, footerTop + 88);



            ctx.restore();



        } else if (state.frame === 'y2k') {

            const pill = ctx.createLinearGradient(

                0, footerTop + 8,

                0, footerTop + 40

            );



            pill.addColorStop(0, '#ffffff');

            pill.addColorStop(1, '#f0eaff');



            fillRounded(ctx, centerX - 112, footerTop + 8, 224, 32, 16, pill);



            const holoStroke = ctx.createLinearGradient(

                centerX - 112, 0,

                centerX + 112, 0

            );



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



            ctx.fillText(

                state.caption || 'made of little memories',

                centerX,

                footerTop + 64

            );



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



            ctx.fillText(

                state.caption || 'little things, lovely days.',

                centerX,

                footerTop + 68

            );

        }



        ctx.restore();

    }



    // =====================================================

    // PHOTO CARD STYLE (per frame)

    // =====================================================



    function photoRadius() {

        if (state.frame === 'minimal') return 2;

        if (state.frame === 'retro') return 3;



        return 5;

    }



    function photoShadow() {

        switch (state.frame) {

            case 'retro':

                return '#6d543833';

            case 'pink':

                return '#c9728f2e';

            case 'y2k':

                return '#7a63c138';

            case 'minimal':

                return '#2a26221a';

            default:

                return '#493b351f';

        }

    }



    function photoBacking() {

        switch (state.frame) {

            case 'retro':

                return '#fffaf0';

            case 'pink':

                return '#fffafc';

            default:

                return '#ffffff';

        }

    }



    function photoOutline() {

        switch (state.frame) {

            case 'pink':

                return '#f4c6d4';

            case 'classic':

                return '#eadfd6';

            case 'y2k':

                return '#d9cffa';

            case 'retro':

                return '#d9c6a4';

            default:

                return null;

        }

    }



    // =====================================================
    // PENYESUAIAN FOTO
    // =====================================================

    function buildPhotoFilter() {
        const parts = [];
        const preset = filters[state.filter];

        if (preset && preset !== 'none') {
            parts.push(preset);
        }

        parts.push(
            `brightness(${state.brightness}%)`,
            `contrast(${state.contrast}%)`,
            `saturate(${state.saturation}%)`
        );

        return parts.join(' ');
    }

    // Efek diterapkan pada foto saja; bingkai, tulisan, dan stiker tidak ikut berubah.
    function drawAdjustedPhoto(image, x, y, width, height, radius) {
        ctx.save();

        // Batasi efek di dalam area foto agar tidak mengenai bingkai.
        roundedRect(ctx, x, y, width, height, radius);
        ctx.clip();

        // Flip/Mirror hanya membalik foto secara horizontal.
        ctx.translate(x + width / 2, y + height / 2);
        if (state.mirrored) {
            ctx.scale(-1, 1);
        }

        ctx.filter = buildPhotoFilter();
        drawImageCover(
            ctx,
            image,
            -width / 2,
            -height / 2,
            width,
            height,
            radius
        );

        // Temperature: nilai positif memberi nuansa hangat,
        // nilai negatif memberi nuansa dingin.
        if (state.temperature !== 0) {
            const intensity = Math.abs(state.temperature) / 100 * 0.28;

            ctx.save();
            ctx.filter = 'none';
            ctx.globalCompositeOperation = 'soft-light';
            ctx.globalAlpha = intensity;
            ctx.fillStyle = state.temperature > 0
                ? '#ff9858'
                : '#70aaff';
            ctx.fillRect(-width / 2, -height / 2, width, height);
            ctx.restore();
        }

        ctx.restore();
    }

    // Memperbarui angka di samping slider dan status tombol Mirror.
    function updateAdjustmentUI() {
        if (brightnessInput) brightnessInput.value = String(state.brightness);
        if (contrastInput) contrastInput.value = String(state.contrast);
        if (saturationInput) saturationInput.value = String(state.saturation);
        if (temperatureInput) temperatureInput.value = String(state.temperature);

        if (brightnessValue) brightnessValue.textContent = `${state.brightness}%`;
        if (contrastValue) contrastValue.textContent = `${state.contrast}%`;
        if (saturationValue) saturationValue.textContent = `${state.saturation}%`;

        if (temperatureValue) {
            const temperatureText = state.temperature > 0
                ? `+${state.temperature}`
                : String(state.temperature);
            temperatureValue.textContent = state.temperature === 0
                ? 'Normal'
                : temperatureText;
        }

        if (flipMirrorButton) {
            flipMirrorButton.classList.toggle('active', state.mirrored);
            flipMirrorButton.setAttribute('aria-pressed', String(state.mirrored));
        }
    }

    function bindAdjustmentSlider(input, stateKey) {
        if (!input) return;

        input.addEventListener('input', () => {
            const value = Number(input.value);
            if (!Number.isFinite(value)) return;

            state[stateKey] = value;
            updateAdjustmentUI();
            render();
        });
    }

    // =====================================================

    // RENDER CANVAS

    // =====================================================



    function imagesReady() {
        return images.length > 0 && images.every(
            (image) => image.complete && image.naturalWidth > 0
        );
    }

    function getLayoutMetrics() {
        const photoWidth = 270;
        const photoHeight = 190;
        const gap = 12;
        const pad = 28;
        const footerHeight = 105;
        const total = images.length;

        const columns = state.layout === 'horizontal'
            ? total
            : state.layout === 'grid' ? 2 : 1;

        const rows = state.layout === 'horizontal'
            ? 1
            : state.layout === 'grid'
                ? Math.ceil(total / 2)
                : total;

        const contentWidth = columns * photoWidth + (columns - 1) * gap;
        const contentHeight = rows * photoHeight + (rows - 1) * gap;

        return {
            photoWidth,
            photoHeight,
            gap,
            pad,
            footerHeight,
            columns,
            rows,
            width: contentWidth + pad * 2,
            height: contentHeight + pad * 2 + footerHeight
        };
    }

    // Menggambar seluruh desain ke Canvas target.
    // scale 1 untuk pratinjau; scale 4 untuk hasil HD.
    function drawScene(target, scale) {
        if (!imagesReady()) return false;

        const targetCtx = target.getContext('2d');
        if (!targetCtx) return false;

        const metrics = getLayoutMetrics();
        logicalCanvasWidth = metrics.width;
        logicalCanvasHeight = metrics.height;
        target.width = Math.max(1, Math.round(metrics.width * scale));
        target.height = Math.max(1, Math.round(metrics.height * scale));

        const scaleX = target.width / metrics.width;
        const scaleY = target.height / metrics.height;
        const previousCtx = ctx;
        const previousScale = renderScale;

        ctx = targetCtx;
        renderScale = scaleX;

        try {
            ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            drawFrameBackground(metrics.width, metrics.height);

            const radius = photoRadius();
            const backingRadius = state.frame === 'minimal'
                ? 2
                : state.frame === 'retro' ? 4 : 8;

            images.forEach((image, index) => {
                const x = metrics.pad + (index % metrics.columns) * (metrics.photoWidth + metrics.gap);
                const y = metrics.pad + Math.floor(index / metrics.columns) * (metrics.photoHeight + metrics.gap);

                // Bayangan dan kartu foto.
                ctx.save();
                ctx.shadowColor = photoShadow();
                ctx.shadowBlur = (state.frame === 'y2k' ? 13 : 9) * renderScale;
                ctx.shadowOffsetY = 3 * renderScale;
                fillRounded(
                    ctx,
                    x - 3,
                    y - 3,
                    metrics.photoWidth + 6,
                    metrics.photoHeight + 6,
                    backingRadius,
                    photoBacking()
                );
                ctx.restore();

                // Garis tipis pada kartu foto.
                const outline = photoOutline();
                if (outline) {
                    ctx.save();
                    ctx.strokeStyle = outline;
                    ctx.lineWidth = 1;
                    roundedRect(
                        ctx,
                        x - 3,
                        y - 3,
                        metrics.photoWidth + 6,
                        metrics.photoHeight + 6,
                        backingRadius
                    );
                    ctx.stroke();
                    ctx.restore();
                }

                // Filter, brightness, contrast, saturation, temperature,
                // dan Flip/Mirror diterapkan hanya pada foto.
                drawAdjustedPhoto(
                    image,
                    x,
                    y,
                    metrics.photoWidth,
                    metrics.photoHeight,
                    radius
                );

                // Border foto.
                ctx.save();
                if (state.frame === 'y2k') {
                    const photoHolo = ctx.createLinearGradient(
                        x, y,
                        x + metrics.photoWidth,
                        y + metrics.photoHeight
                    );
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
                roundedRect(ctx, x, y, metrics.photoWidth, metrics.photoHeight, radius);
                ctx.stroke();
                ctx.restore();
            });

            drawFooter(metrics.width, metrics.height);
            drawFrameDecoration(metrics.width, metrics.height, metrics.pad);

            // Stiker tetap memakai posisi koordinat desain.
            state.stickers.forEach((sticker) => {
                ctx.save();
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.font = '27px Arial';
                ctx.fillStyle = state.frame === 'retro'
                    ? '#8d6746'
                    : state.frame === 'y2k'
                        ? '#806bc5'
                        : '#bd7890';
                ctx.fillText(sticker.char, sticker.x, sticker.y);
                ctx.restore();
            });
        } finally {
            ctx = previousCtx;
            renderScale = previousScale;
        }

        return true;
    }

    // Pratinjau tetap ringan; resolusi HD dibuat khusus saat ekspor.
    function render() {
        if (!images.length) {
            logicalCanvasWidth = 520;
            logicalCanvasHeight = 220;
            canvas.width = 520;
            canvas.height = 220;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            drawFrameBackground(520, 220);
            ctx.fillStyle = '#766a65';
            ctx.textAlign = 'center';
            ctx.font = '16px Arial';
            ctx.fillText('Belum ada foto untuk diedit.', 260, 105);
            return;
        }

        if (!imagesReady()) return;
        drawScene(canvas, 1);
    }

    // =====================================================

    // LOAD IMAGES

    // =====================================================



    images.forEach((image) => {

        image.onload = render;



        image.onerror = () => {

            console.error('Ada foto yang gagal dimuat.');

        };

    });



    if (images.length && images.every(

        (image) => image.complete && image.naturalWidth > 0

    )) {

        render();

    } else if (!images.length) {

        render();

    }



    // Pilihan awal.

    if (frameSelect) frameSelect.value = state.frame;

    if (layoutSelect) layoutSelect.value = state.layout;

    updateAdjustmentUI();

    bindAdjustmentSlider(brightnessInput, 'brightness');
    bindAdjustmentSlider(contrastInput, 'contrast');
    bindAdjustmentSlider(saturationInput, 'saturation');
    bindAdjustmentSlider(temperatureInput, 'temperature');

    flipMirrorButton?.addEventListener('click', () => {
        state.mirrored = !state.mirrored;
        updateAdjustmentUI();
        render();
    });


    // Ganti gaya bingkai.

    frameSelect?.addEventListener('change', () => {

        state.frame = frameSelect.value;

        render();

    });



    // Ganti tata letak.

    layoutSelect?.addEventListener('change', () => {

        state.layout = layoutSelect.value;

        render();

    });



    // Filter foto.

    document.querySelectorAll('.filter-option').forEach((button) => {

        button.addEventListener('click', () => {

            document.querySelectorAll('.filter-option').forEach((item) => {

                item.classList.remove('active');

            });



            button.classList.add('active');



            state.filter = button.dataset.filter || 'none';



            render();

        });

    });



    // Warna latar pilihan pengguna.

    document.querySelectorAll('.color-options button').forEach((button) => {

        button.addEventListener('click', () => {

            document.querySelectorAll('.color-options button').forEach((item) => {

                item.classList.remove('active');

            });



            button.classList.add('active');



            state.customBg = button.dataset.color || null;



            render();

        });

    });



    // Tambahkan stiker (muncul di tengah, lalu bisa digeser).

    document.querySelectorAll('.sticker-options button').forEach((button) => {

        button.addEventListener('click', () => {

            const sticker = button.dataset.sticker;



            if (!sticker || !images.length) return;



            const offset = (state.stickers.length % 5) * 14;



            state.stickers.push({

                char: sticker,

                x: logicalCanvasWidth / 2 + offset,
                y: logicalCanvasHeight / 2 - 40 + offset

            });



            render();

        });

    });



    // =====================================================

    // GESER STIKER (mouse & sentuhan)

    // =====================================================



    let dragging = null;

    let dragOffset = { x: 0, y: 0 };



    // Ubah posisi pointer di layar menjadi posisi di dalam canvas.

    function canvasPoint(clientX, clientY) {

        const rect = canvas.getBoundingClientRect();



        return {
            x: (clientX - rect.left) * (logicalCanvasWidth / rect.width),
            y: (clientY - rect.top) * (logicalCanvasHeight / rect.height)
        };

    }



    // Cari stiker yang disentuh (yang paling atas lebih dulu).

    function findSticker(point) {

        for (let i = state.stickers.length - 1; i >= 0; i--) {

            const s = state.stickers[i];



            if (Math.hypot(point.x - s.x, point.y - s.y) <= 22) {

                return i;

            }

        }



        return -1;

    }



    canvas.addEventListener('pointerdown', (event) => {

        const point = canvasPoint(event.clientX, event.clientY);

        const index = findSticker(point);



        if (index === -1) return;



        // Pindahkan ke paling atas supaya tidak tertutup stiker lain.

        const [picked] = state.stickers.splice(index, 1);

        state.stickers.push(picked);



        dragging = picked;

        dragOffset = { x: point.x - picked.x, y: point.y - picked.y };



        canvas.setPointerCapture(event.pointerId);

        canvas.style.cursor = 'grabbing';



        render();

    });



    canvas.addEventListener('pointermove', (event) => {

        const point = canvasPoint(event.clientX, event.clientY);



        if (!dragging) {

            canvas.style.cursor = findSticker(point) !== -1 ? 'grab' : '';

            return;

        }



        // Batasi agar stiker tidak keluar dari canvas.

        dragging.x = Math.min(
            logicalCanvasWidth - 14,
            Math.max(14, point.x - dragOffset.x)
        );

        dragging.y = Math.min(
            logicalCanvasHeight - 14,
            Math.max(14, point.y - dragOffset.y)
        );



        render();

    });



    function stopDrag() {

        dragging = null;

        canvas.style.cursor = '';

    }



    canvas.addEventListener('pointerup', stopDrag);

    canvas.addEventListener('pointercancel', stopDrag);



    // Di HP: cegah halaman ikut ter-scroll hanya saat menyentuh stiker.

    canvas.addEventListener('touchstart', (event) => {

        const touch = event.touches[0];



        if (touch && findSticker(canvasPoint(touch.clientX, touch.clientY)) !== -1) {

            event.preventDefault();

        }

    }, { passive: false });



    // Klik dua kali pada stiker untuk menghapusnya.

    canvas.addEventListener('dblclick', (event) => {

        const index = findSticker(canvasPoint(event.clientX, event.clientY));



        if (index === -1) return;



        state.stickers.splice(index, 1);

        render();

    });



    // Caption.

    captionInput?.addEventListener('input', () => {

        state.caption = captionInput.value;



        render();

    });



    // =====================================================

    // RESET EDITOR

    // =====================================================



    document.getElementById('resetEditor')?.addEventListener('click', () => {

        state.frame = 'classic';

        state.layout = 'vertical';

        state.customBg = null;

        state.filter = 'none';

        state.brightness = 100;
        state.contrast = 100;
        state.saturation = 100;
        state.temperature = 0;
        state.mirrored = false;

        state.stickers = [];

        state.caption = '';



        if (frameSelect) frameSelect.value = 'classic';

        if (layoutSelect) layoutSelect.value = 'vertical';

        if (captionInput) captionInput.value = '';

        updateAdjustmentUI();



        document.querySelectorAll('.filter-option').forEach((button) => {

            button.classList.toggle(

                'active',

                button.dataset.filter === 'none'

            );

        });



        document.querySelectorAll('.color-options button').forEach((button) => {

            button.classList.remove('active');

        });



        render();

    });



    // Kembali ke halaman hasil foto.

    document.getElementById('backResult')?.addEventListener('click', () => {

        window.location.href = 'result.php';

    });



    // =====================================================

    // EXPORT PHOTO

    // =====================================================



    function getSafeExportScale(requestedScale) {
        const metrics = getLayoutMetrics();
        const basePixels = metrics.width * metrics.height;
        const scale = Math.min(
            requestedScale,
            EXPORT.maxSide / metrics.width,
            EXPORT.maxSide / metrics.height,
            Math.sqrt(EXPORT.maxPixels / basePixels)
        );
        return Math.max(1, scale);
    }

    function canvasToBlob(source, quality) {
        return new Promise((resolve) => {
            source.toBlob(resolve, 'image/jpeg', quality);
        });
    }

    function releaseCanvas(source) {
        if (!source) return;
        source.width = 1;
        source.height = 1;
    }

    function createHDExportCanvas() {
        const output = document.createElement('canvas');
        const actualScale = getSafeExportScale(EXPORT.scale);
        const success = drawScene(output, actualScale);
        if (!success) {
            releaseCanvas(output);
            return null;
        }
        return output;
    }

    function createSuccessPreviewDataUrl(source, maxDimension = 1000) {
        const largestSide = Math.max(source.width, source.height);
        const scale = Math.min(1, maxDimension / largestSide);
        const previewCanvas = document.createElement('canvas');
        previewCanvas.width = Math.max(1, Math.round(source.width * scale));
        previewCanvas.height = Math.max(1, Math.round(source.height * scale));

        const previewCtx = previewCanvas.getContext('2d');
        if (!previewCtx) {
            throw new Error('Pratinjau foto tidak dapat dibuat.');
        }

        previewCtx.imageSmoothingEnabled = true;
        previewCtx.imageSmoothingQuality = 'high';
        previewCtx.drawImage(
            source,
            0, 0, source.width, source.height,
            0, 0, previewCanvas.width, previewCanvas.height
        );

        const preview = previewCanvas.toDataURL('image/jpeg', 0.82);
        releaseCanvas(previewCanvas);
        return preview;
    }

    async function exportHDPhoto() {
        const output = createHDExportCanvas();
        if (!output) {
            throw new Error('Foto belum siap untuk diekspor.');
        }

        try {
            const blob = await canvasToBlob(output, EXPORT.downloadQuality);
            if (!blob) {
                throw new Error('Gagal membuat file foto HD.');
            }
            const preview = createSuccessPreviewDataUrl(output);
            return { blob, preview };
        } finally {
            releaseCanvas(output);
        }
    }

    // Download hasil editor.

    document.getElementById('downloadPhoto')?.addEventListener(
        'click',
        async (event) => {
            if (!imagesReady()) {
                alert('Belum ada foto yang siap diunduh.');
                return;
            }

            const button = event.currentTarget;
            if (button) button.disabled = true;

            try {
                const exported = await exportHDPhoto();
                const url = URL.createObjectURL(exported.blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = 'PhotoCkrek-Memories.jpg';
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1500);
                openFeedbackModal();
            } catch (error) {
                console.error('Download PhotoCkrek gagal:', error);
                alert(error.message || 'Foto belum dapat diunduh.');
            } finally {
                if (button) button.disabled = false;
            }
        }
    );

    // =====================================================
    // FEEDBACK MODAL — DIBUKA SETIAP KALI DOWNLOAD BERHASIL DIMULAI
    // =====================================================

    const feedbackModal = document.getElementById('feedbackModal');
    const feedbackForm = document.getElementById('feedbackForm');
    const feedbackRatingInput = document.getElementById('feedbackRating');
    const feedbackRatingLabel = document.getElementById('feedbackRatingLabel');
    const feedbackRatingButtons = feedbackModal
        ? Array.from(feedbackModal.querySelectorAll('[data-rating]'))
        : [];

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

        feedbackRatingButtons.forEach((button) => {
            const buttonRating = Number(button.dataset.rating);
            const selected = buttonRating <= rating;
            button.classList.toggle('is-active', selected);
            button.setAttribute('aria-pressed', String(buttonRating === rating));
        });

        if (feedbackRatingLabel) {
            feedbackRatingLabel.textContent = feedbackRatingTexts[rating];
        }
    }

    function openFeedbackModal() {
        if (!feedbackModal || !feedbackForm) return;

        feedbackForm.reset();
        setFeedbackRating(5);

        const status = document.getElementById('feedbackStatus');
        const submitButton = document.getElementById('submitFeedback');

        if (status) status.textContent = '';
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = 'Kirim Penilaian';
        }

        feedbackModal.hidden = false;
        document.body.classList.add('feedback-modal-open');
    }

    function closeFeedbackModal() {
        if (!feedbackModal) return;
        feedbackModal.hidden = true;
        document.body.classList.remove('feedback-modal-open');
    }

    feedbackRatingButtons.forEach((button) => {
        button.addEventListener('click', () => {
            setFeedbackRating(button.dataset.rating);
        });
    });

    document.getElementById('closeFeedback')?.addEventListener('click', closeFeedbackModal);
    document.getElementById('skipFeedback')?.addEventListener('click', closeFeedbackModal);

    feedbackModal?.addEventListener('click', (event) => {
        if (event.target === feedbackModal) {
            closeFeedbackModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && feedbackModal && !feedbackModal.hidden) {
            closeFeedbackModal();
        }
    });

    feedbackForm?.addEventListener('submit', async (event) => {
        event.preventDefault();

        const form = event.currentTarget;
        const status = document.getElementById('feedbackStatus');
        const submitButton = document.getElementById('submitFeedback');
        const emailInput = document.getElementById('feedbackEmail');
        const consentInput = document.getElementById('marketingConsent');
        const consent = Boolean(consentInput?.checked);
        let email = (emailInput?.value || '').trim();

        // Email tidak disimpan maupun diteruskan jika pengguna tidak menyetujui promosi.
        if (!consent) {
            email = '';
            if (emailInput) emailInput.value = '';
        }

        if (!form.reportValidity()) return;

        if (consent && !email) {
            if (status) {
                status.textContent = 'Masukkan alamat email untuk menerima informasi dan promosi PhotoCkrek.';
            }
            emailInput?.focus();
            return;
        }

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = 'Mengirim...';
        }
        if (status) status.textContent = 'Mengirim masukanmu...';

        const payload = {
            rating: Number(feedbackRatingInput?.value || 5),
            reason: document.getElementById('feedbackReason')?.value || '',
            suggestion: document.getElementById('feedbackSuggestion')?.value || '',
            email: consent ? email : '',
            marketing_consent: consent,
            company_website: form.elements.company_website?.value || '',
            source: 'editor_download'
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
            } catch (parseError) {
                throw new Error('Respons server tidak valid. Silakan coba lagi.');
            }

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Feedback belum berhasil dikirim.');
            }

            if (status) {
                status.textContent = 'Terima kasih! Penilaian dan masukanmu berhasil dikirim. ♡';
            }

            if (submitButton) {
                submitButton.textContent = 'Berhasil dikirim';
            }

            window.setTimeout(() => {
                closeFeedbackModal();
            }, 1600);

        } catch (error) {
            console.error('Pengiriman feedback PhotoCkrek gagal:', error);
            if (status) {
                status.textContent = error.message || 'Terjadi kesalahan. Coba kirim kembali.';
            }
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = 'Coba Kirim Kembali';
            }
        }
    });

    // =====================================================

    // EMAIL MODAL

    // =====================================================



    document.getElementById('sendEmail')?.addEventListener('click', () => {

        if (!images.length) {

            alert('Belum ada foto yang bisa dikirim.');

            return;

        }



        render();



        const thumbContainer = document.getElementById('emailThumb');



        if (thumbContainer) {

            thumbContainer.innerHTML = '';



            const thumb = document.createElement('img');



            thumb.src = canvas.toDataURL('image/jpeg', 0.75);

            thumb.alt = 'Pratinjau foto PhotoCkrek';



            thumbContainer.append(thumb);

        }



        if (modal) modal.hidden = false;

    });



    // Menutup modal email.

    document.getElementById('closeEmail')?.addEventListener('click', () => {

        if (modal) modal.hidden = true;

    });



    modal?.addEventListener('click', (event) => {

        if (event.target === modal) {

            modal.hidden = true;

        }

    });



    // =====================================================

    // SEND EMAIL

    // =====================================================



    emailForm?.addEventListener('submit', async (event) => {

        event.preventDefault();



        const form = event.currentTarget;

        const status = document.getElementById('emailStatus');

        const button = document.getElementById('submitEmail');



        if (!form.reportValidity()) return;



        if (button) {

            button.disabled = true;

            button.textContent = 'Mengirim kenangan...';

        }



        if (status) {

            status.textContent = 'Menyiapkan foto HD...';

        }



        try {

            if (!imagesReady()) {
                throw new Error('Foto belum siap. Muat ulang halaman lalu coba lagi.');
            }

            const exported = await exportHDPhoto();
            const blob = exported.blob;
            const finalPreview = exported.preview;



            if (blob.size > EXPORT.emailMaxBytes) {
                throw new Error(
                    `Ukuran foto ${(blob.size / 1048576).toFixed(2)} MB. ` +
                    'Batas maksimal lampiran adalah 10 MB. Foto tidak dikompres.'
                );
            }



            const base64 = await new Promise((resolve, reject) => {

                const reader = new FileReader();



                reader.onload = () => resolve(reader.result);

                reader.onerror = reject;



                reader.readAsDataURL(blob);

            });



            const formData = new FormData(form);



            const params = {

                recipient_name: formData.get('recipient_name') || 'there',

                recipient_email: formData.get('recipient_email'),

                subject: formData.get('subject'),

                personal_message: formData.get('message') || '',

                photo_attachment: base64,

                photo_filename: 'PhotoCkrek-Memories.jpg'

            };



            if (status) {

                status.textContent = `Mengirim foto HD (${(blob.size / 1048576).toFixed(2)} MB)...`;

            }



            const response = await fetch('api/send_email.php', {

                method: 'POST',



                headers: {

                    'Content-Type': 'application/json'

                },



                body: JSON.stringify({

                    recipient_name: params.recipient_name,

                    recipient_email: params.recipient_email,

                    subject: params.subject,

                    message: params.personal_message,

                    photo_attachment: params.photo_attachment,

                    photo_filename: params.photo_filename

                })

            });



            const responseText = await response.text();



            let result;



            try {

                result = JSON.parse(responseText);

            } catch (error) {

                throw new Error(

                    'Respons PHP tidak valid: ' +

                    responseText.substring(0, 300)

                );

            }



            if (!response.ok || !result.success) {

                throw new Error(result.message || 'Email gagal dikirim.');

            }



            // Mencatat riwayat email.

            let currentSettings = {};



            try {

                currentSettings = JSON.parse(

                    localStorage.getItem('photockrek_settings') || '{}'

                );

            } catch (error) {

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



            // Simpan email penerima. Kegagalan penyimpanan lokal
            // tidak boleh membatalkan email yang sudah berhasil dikirim.
            try {
                localStorage.setItem(
                    'photockrek_last_email',
                    params.recipient_email
                );
            } catch (storageError) {
                console.warn('Email penerima tidak dapat disimpan di browser:', storageError);
            }

            // Simpan foto HD untuk tombol Unduh di halaman Success.
            // Jika localStorage penuh, simpan pratinjau lebih kecil.
            // Lampiran email tetap memakai Blob HD yang sama dengan Download.
            try {
                localStorage.setItem('photockrek_final_photo', base64);
            } catch (storageError) {
                console.warn('Foto HD terlalu besar untuk localStorage. Menyimpan pratinjau Success.', storageError);
                try {
                    localStorage.setItem('photockrek_final_photo', finalPreview);
                } catch (previewError) {
                    console.warn('Pratinjau Success juga tidak dapat disimpan:', previewError);
                }
            }

            window.location.href = 'success.php';



        } catch (error) {

            if (status) {

                status.textContent =

                    'Belum berhasil mengirim: ' +

                    (error.message || 'Periksa konfigurasi Brevo.');

            }



            if (button) {

                button.disabled = false;

                button.textContent = 'Kirim Foto 💌';

            }

        }

    });

})();
