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

    ctx.fillStyle = '#387632';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(38, 86, 33, 0.45)' : 'rgba(72, 138, 63, 0.38)');
        grad.addColorStop(1, 'rgba(56, 118, 50, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(30, 72, 26, 0.65)';
        else if (t === 1) ctx.fillStyle = 'rgba(84, 152, 74, 0.5)';
        else ctx.fillStyle = 'rgba(62, 126, 54, 0.55)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טקסטורת חזית וילה ריאליסטית (טיח בהיר + פס אבן תחתון + חלונות עם מסגרת והשתקפות + דלת עץ)
function createVillaFacadeTex(wallHex, trimHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 512, 256);

    // טקסטורת טיח עדינה
    for (let i = 0; i < 900; i++) {
        const x = (i * 137) % 512;
        const y = (i * 251) % 256;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(120,105,85,0.06)' : 'rgba(255,255,255,0.14)';
        ctx.fillRect(x, y, 2, 2);
    }

    // פס אבן/צוקל תחתון
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 214, 512, 42);

    const drawWindow = (wx, wy, ww, wh) => {
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(wx, wy, ww, wh);
        // השתקפות זכוכית אלכסונית עדינה
        ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + ww * 0.5, wy);
        ctx.lineTo(wx + ww * 0.18, wy + wh);
        ctx.lineTo(wx, wy + wh);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
    };

    // שני חלונות סימטריים ודלת כניסה מעץ במרכז
    drawWindow(48, 66, 118, 92);
    drawWindow(346, 66, 118, 92);

    // דלת עץ מרכזית
    ctx.fillStyle = '#475569';
    ctx.fillRect(216, 74, 80, 182);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(222, 80, 68, 176);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(276, 168, 6, 12);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}
