import * as THREE from 'three';

let cachedShopAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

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

// טקסטורת טיילת קניות מרוצפת וחמה
function createPromenadeTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#b8afa2';
    ctx.fillRect(0, 0, size, size);

    const tile = 64;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            const alt = ((x / tile + y / tile) % 2) === 0;
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.06)' : 'rgba(60, 50, 40, 0.06)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(80, 70, 58, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 3, 3);
}
// טקסטורת חניון עם קווי סימון חניה חדים
function createParkingLotTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#2d3540';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 600; i++) {
        const px = (i * 97) % size;
        const py = (i * 173) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(px, py, 3, 3);
    }

    ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
    const bayW = 64;
    for (let x = 0; x <= size; x += bayW) {
        ctx.fillRect(x - 2, 16, 4, 150);
        ctx.fillRect(x - 2, size - 166, 4, 150);
    }
    ctx.fillRect(0, 16, size, 4);
    ctx.fillRect(0, size - 20, size, 4);

    return sharpenTexture(new THREE.CanvasTexture(c), 2, 1);
}

// טקסטורת חזית קניון / חנויות עם חלונות ראווה, שלטים וקיר אבן חם
function createStorefrontFacadeTex(wallHex, signColors, isTwoStory) {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, size, size);

    // סיתות אבן עדין
    ctx.fillStyle = 'rgba(95, 76, 52, 0.14)';
    for (let y = 32; y < size; y += 32) ctx.fillRect(0, y, size, 2);

    // כרכוב עליון
    ctx.fillStyle = '#f7f2e8';
    ctx.fillRect(0, 0, size, 24);

    // קומה שנייה (אם קיימת) עם חלונות משרדים/קניון עדינים
    if (isTwoStory) {
        for (let i = 0; i < 6; i++) {
            const wx = 26 + i * 82;
            ctx.fillStyle = '#f7f2e8';
            ctx.fillRect(wx - 4, 52, 56, 118);
            ctx.fillStyle = '#4c6885';
            ctx.fillRect(wx, 56, 48, 110);
        }
        ctx.fillStyle = '#f7f2e8';
        ctx.fillRect(0, 198, size, 14);
    }

    // שורת חנויות בקומת הקרקע (3 חנויות עם שלט וחלון ראווה רחב)
    const shopTop = isTwoStory ? 226 : 64;
    const shopW = size / 3;

    for (let s = 0; s < 3; s++) {
        const sx = s * shopW + 12;
        const sw = shopW - 24;

        // שלט חנות צבעוני-מאופק
        ctx.fillStyle = signColors[s % signColors.length];
        ctx.fillRect(sx, shopTop, sw, 38);

        // פס כיתוב לבן מדומה על השלט
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fillRect(sx + sw * 0.2, shopTop + 14, sw * 0.6, 10);

        // מסגרת חלון ראווה + זכוכית חמה ומוארת בעדינות
        const winY = shopTop + 48;
        const winH = size - winY - 18;
        ctx.fillStyle = '#334155';
        ctx.fillRect(sx - 3, winY - 3, sw + 6, winH + 6);

        const grad = ctx.createLinearGradient(sx, winY, sx, winY + winH);
        grad.addColorStop(0, '#5a7896');
        grad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = grad;
        ctx.fillRect(sx, winY, sw, winH);
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 1, 1);
}
