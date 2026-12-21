import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createLawnTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#4d8b31';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 32) {
        ctx.fillStyle = (y / 32) % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(0, y, size, 32);
    }

    for (let i = 0; i < 1800; i++) {
        const x = (i * 137) % size;
        const y = (i * 251) % size;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(132, 204, 22, 0.25)' : 'rgba(20, 83, 45, 0.25)';
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createVillaWallTex(plasterHex, stoneHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = plasterHex;
    ctx.fillRect(0, 0, 256, 128);

    // חיפוי אבן בחלק התחתון של הקיר
    ctx.fillStyle = stoneHex;
    ctx.fillRect(0, 96, 256, 32);
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1.5;
    for (let y = 96; y < 128; y += 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }

    const drawWindow = (wx, wy, ww, wh) => {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.fillRect(wx + 2, wy + 2, ww * 0.45, wh - 4);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
        ctx.fillRect(wx, wy + wh * 0.5 - 1, ww, 2);
    };

    drawWindow(26, 26, 48, 44);
    drawWindow(182, 26, 48, 44);

    // דלת כניסה מעץ עם מסגרת אבן
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(104, 42, 48, 86);
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(108, 46, 40, 82);
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(141, 88, 2.5, 0, Math.PI * 2); ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createTileRoofTex(baseHex, darkHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    for (let y = 0; y < 128; y += 16) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + 13, 128, 3);
        for (let x = (y / 16) % 2 * 8; x < 128; x += 16) {
            ctx.fillRect(x, y, 2, 14);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

