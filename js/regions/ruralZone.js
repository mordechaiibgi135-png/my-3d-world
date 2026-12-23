import * as THREE from 'three';

let cachedRuralAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// כר דשא ירוק-זית פסטורלי, רך ורגוע
function createRuralMeadowTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#587b3b';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89 + 17) % size;
        const py = (i * 149 + 31) % size;
        const rad = 36 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(72, 102, 46, 0.42)' : 'rgba(104, 140, 68, 0.35)');
        grad.addColorStop(1, 'rgba(88, 123, 59, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(66, 94, 42, 0.5)';
        else if (t === 1) ctx.fillStyle = 'rgba(116, 152, 78, 0.42)';
        else ctx.fillStyle = 'rgba(94, 130, 60, 0.45)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

// טיח כפרי בהיר ועדין (באותה שפה שקטה ונקייה של ancientZone)
function createRuralPlasterTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 12; i++) {
        const px = (i * 67 + 19) % size;
        const py = (i * 113 + 29) % size;
        const rad = 20 + (i % 4) * 8;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? darkHex : lightHex);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 350; i++) {
        const x = (i * 73) % size;
        const y = (i * 139) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(150, 130, 105, 0.07)' : 'rgba(255, 255, 255, 0.16)';
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createBarnWoodTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(82, 50, 28, 0.35)';
    for (let x = 0; x < size; x += 12) {
        ctx.fillRect(x, 0, 2, size);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}

function createHayBaleTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cfa04c';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 500; i++) {
        const x = (i * 43) % size;
        const y = (i * 79) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(234, 198, 118, 0.45)' : 'rgba(166, 120, 46, 0.35)';
        ctx.fillRect(x, y, 6, 1.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createTerracottaTileTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 8) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + 6, size, 2);
        ctx.fillStyle = lightHex;
        ctx.fillRect(0, y, size, 1.5);
        const off = ((y / 8) % 2) * 4;
        for (let x = -8; x < size + 8; x += 8) ctx.fillRect(x + off, y, 1.5, 8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.5);
    return tex;
}
