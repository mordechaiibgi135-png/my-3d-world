import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת דשא כהה ועמוקה יותר (עדיין בהירה מיער האורנים #173322)
function createMidVillaGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#285923';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(26, 64, 23, 0.55)' : 'rgba(54, 112, 47, 0.42)');
        grad.addColorStop(1, 'rgba(40, 89, 35, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(22, 54, 19, 0.75)';
        else if (t === 1) ctx.fillStyle = 'rgba(62, 124, 54, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(48, 102, 42, 0.65)';
        else ctx.fillStyle = 'rgba(32, 74, 28, 0.65)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טקסטורת קיר עשירה ובולטת יותר: חיפוי לבנים/אבן מדורג, פס בסיס כהה וקרניז עליון
function createSubtleWallTex(baseHex, blockAltHex, mortarHex, baseStoneHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // חיפוי אבני קיר מדורגות ובולטות ללא חלונות
    const rowH = 16;
    const colW = 32;
    for (let r = 0; r < 6; r++) {
        const y = 8 + r * rowH;
        const offset = (r % 2) * (colW * 0.5);
        for (let col = -1; col < 5; col++) {
            const x = offset + col * colW;
            ctx.fillStyle = (r + col) % 2 === 0 ? baseHex : blockAltHex;
            ctx.fillRect(x + 1, y + 1, colW - 2, rowH - 2);
            ctx.strokeStyle = mortarHex;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 0.5, y + 0.5, colW - 1, rowH - 1);
        }
    }

    // קרניז עליון מודגש מתחת לגג
    ctx.fillStyle = mortarHex;
    ctx.fillRect(0, 0, size, 8);

    // פס בסיס אבן בולט בתחתית הקיר
    ctx.fillStyle = baseStoneHex;
    ctx.fillRect(0, 104, size, 24);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, 104, size, 2.5);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createDenseRoofTilesTex(baseHex, darkHex, highlightHex) {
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
        ctx.fillStyle = highlightHex;
        ctx.fillRect(0, y, size, 1.5);

        const offset = ((y / rowH) % 2) * (colW * 0.5);
        for (let x = -colW; x < size + colW; x += colW) {
            ctx.fillStyle = darkHex;
            ctx.fillRect(x + offset, y, 1.5, rowH);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.2, 1.2);
    return tex;
}
