import * as THREE from 'three';

let cachedShopAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function sharpenTexture(tex, rx = 1, ry = 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
}

function createSidewalkPlazaTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#a8b0ba';
    ctx.fillRect(0, 0, size, size);

    const tile = 64;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            const alt = ((x / tile + y / tile) % 2) === 0;
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.05)' : 'rgba(30, 41, 59, 0.06)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 3, 3);
}
// טקסטורת קיר חנות עם חלונות ראווה, דלת כניסה מרכזית, שלט וסחורה מוצגת מבפנים!
function createShopWallTex(opts) {
    const { wallHex, signHex, accentHex, displayType } = opts;
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    // קיר אבן/טיח חם
    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(90, 75, 55, 0.14)';
    for (let y = 32; y < size; y += 32) ctx.fillRect(0, y, size, 2);

    // כרכוב עליון + צוקל תחתון
    ctx.fillStyle = '#f7f2e8';
    ctx.fillRect(0, 0, size, 24);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(0, size - 28, size, 28);

    // שלט חנות רחב מעל החזית
    ctx.fillStyle = signHex;
    ctx.fillRect(36, 56, size - 72, 64);
    ctx.strokeStyle = '#f7f2e8';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 56, size - 72, 64);

    // סמל/כיתוב נקי על השלט
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(110, 82, size - 220, 14);

    // פס צבעוני תחת השלט
    ctx.fillStyle = accentHex;
    ctx.fillRect(36, 128, size - 72, 12);

    // דלת כניסה מרכזית מזמינה
    const doorX = 206, doorY = 180, doorW = 100, doorH = size - 208;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(doorX - 6, doorY - 6, doorW + 12, doorH + 6);
    ctx.fillStyle = '#334155';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(doorX + doorW * 0.48, doorY, 4, doorH);

    // שני חלונות ראווה גדולים משני צדי הדלת עם תצוגת מוצרים
    [42, 330].forEach(wx => {
        const wy = 190, ww = 140, wh = size - 235;
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);

        const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        grad.addColorStop(0, '#5a7896');
        grad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = grad;
        ctx.fillRect(wx, wy, ww, wh);

        // ציור מדפים / סחורה בחלון הראווה לפי סוג החנות
        if (displayType === 'market') {
            ['#b91c1c', '#d97706', '#3b6e29'].forEach((col, idx) => {
                ctx.fillStyle = col;
                ctx.fillRect(wx + 16, wy + 45 + idx * 65, ww - 32, 36);
            });
        } else if (displayType === 'fashion') {
            ['#9e3b20', '#2c5282', '#f7f2e8'].forEach((col, idx) => {
                ctx.fillStyle = col;
                ctx.fillRect(wx + 22 + idx * 36, wy + 55, 24, 135);
            });
        } else if (displayType === 'bakery') {
            ctx.fillStyle = '#7c4a2d';
            ctx.fillRect(wx + 14, wy + 135, ww - 28, 95);
            ctx.fillStyle = '#d97706';
            ctx.fillRect(wx + 24, wy + 110, 34, 24);
            ctx.fillRect(wx + 74, wy + 110, 34, 24);
        } else {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(wx + 20, wy + 45, ww - 40, 62);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(wx + 26, wy + 51, ww - 52, 50);
            ctx.fillStyle = '#7c4a2d';
            ctx.fillRect(wx + 16, wy + 145, ww - 32, 85);
        }
    });

    return sharpenTexture(new THREE.CanvasTexture(c), 1, 1);
}
