import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createMidVillaGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#4a853c';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 36 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(58, 112, 46, 0.42)' : 'rgba(98, 158, 80, 0.35)');
        grad.addColorStop(1, 'rgba(74, 133, 60, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(48, 96, 38, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(110, 170, 90, 0.45)';
        else ctx.fillStyle = 'rgba(82, 142, 66, 0.5)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טקסטורת קיר וילה מופשטת ונקייה (בדיוק באותה שפה גיאומטרית של industryZone ו-ancientZone)
function createVillaWallTex(baseHex, trimHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // פס בסיס אבן עדין
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 112, size, 16);

    // פתחי תאורה מופשטים ונקיים בקצב אחיד (ללא ציור ריאליסטי מצועצע)
    ctx.fillStyle = '#334155';
    for (let col = 0; col < 2; col++) {
        ctx.fillRect(22 + col * 58, 42, 26, 32);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);
    return tex;
}

function createTerracottaTileTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const rowH = 8;
    const colW = 8;
    for (let y = 0; y < size; y += rowH) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + rowH - 2, size, 2);
        ctx.fillStyle = lightHex;
        ctx.fillRect(0, y, size, 1.5);

        const offset = ((y / rowH) % 2) * (colW * 0.5);
        for (let x = -colW; x < size + colW; x += colW) {
            ctx.fillStyle = darkHex;
            ctx.fillRect(x + offset, y, 1.5, rowH);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.5);
    return tex;
}
