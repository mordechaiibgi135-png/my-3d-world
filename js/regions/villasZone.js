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

    ctx.fillStyle = '#367330';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(36, 82, 31, 0.45)' : 'rgba(68, 132, 60, 0.35)');
        grad.addColorStop(1, 'rgba(54, 115, 48, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(28, 68, 24, 0.6)';
        else if (t === 1) ctx.fillStyle = 'rgba(80, 146, 70, 0.45)';
        else ctx.fillStyle = 'rgba(58, 120, 50, 0.5)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טיח נקי וטבעי עם חלון אדריכלי עדין ובודד (ללא דלתות וללא עומס)
function createCleanVillaWallTex(baseHex, darkHex, lightHex) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, 128);

    for (let i = 0; i < 14; i++) {
        const px = (i * 67 + 19) % size;
        const py = (i * 113 + 29) % 128;
        const rad = 18 + (i % 4) * 8;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? darkHex : lightHex);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 550; i++) {
        const x = (i * 131 + Math.sin(i * 0.9) * 29 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.3) * 29 + 128) % 128;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(120, 105, 85, 0.06)' : 'rgba(255, 255, 255, 0.13)';
        ctx.fillRect(x, y, 2, 2);
    }

    // חלון מלבני מודרני ועדין בצד אחד של הקיר בלבד
    const wx = 152, wy = 38, ww = 58, wh = 40;
    ctx.fillStyle = '#334155';
    ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = 'rgba(224, 242, 254, 0.20)';
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + ww * 0.45, wy);
    ctx.lineTo(wx + ww * 0.15, wy + wh);
    ctx.lineTo(wx, wy + wh);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

