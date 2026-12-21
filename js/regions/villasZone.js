import * as THREE from 'three';

let cachedVillaAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createVillaWallTex(baseHex, trimHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    // פס אבן תחתון
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 102, 128, 26);

    // 2 שורות חלונות גדולים וברורים
    for (let row = 0; row < 2; row++) {
        const y = 14 + row * 46;
        for (let col = 0; col < 3; col++) {
            const x = 12 + col * 38;
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(x - 2, y - 2, 28, 30);
            ctx.fillStyle = '#1e3a5f';
            ctx.fillRect(x, y, 24, 26);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(x + 2, y + 2, 9, 22);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}

function createRoofTileTex(baseHex, lineHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = lineHex;
    for (let y = 0; y < 128; y += 16) {
        ctx.fillRect(0, y + 13, 128, 3);
        for (let x = ((y / 16) % 2) * 8; x < 128; x += 16) {
            ctx.fillRect(x, y, 2, 13);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createGrassPadTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3f8838';
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = '#367830';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillRect(64, 64, 64, 64);

    ctx.strokeStyle = 'rgba(20, 60, 20, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 126, 126);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}
