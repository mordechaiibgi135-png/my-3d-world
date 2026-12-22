import * as THREE from 'three';

let cachedRuralAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createRuralMeadowTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#3f6b24';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(48, 84, 26, 0.55)' : 'rgba(84, 128, 44, 0.42)');
        grad.addColorStop(1, 'rgba(63, 107, 36, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(42, 74, 22, 0.72)';
        else if (t === 1) ctx.fillStyle = 'rgba(104, 148, 54, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(76, 120, 38, 0.65)';
        else ctx.fillStyle = 'rgba(52, 92, 28, 0.62)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createPlowedFieldTex(baseHex, furrowDarkHex, furrowLightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const rowH = 6;
    for (let y = 0; y < size; y += rowH) {
        ctx.fillStyle = furrowDarkHex;
        ctx.fillRect(0, y, size, 2.5);
        ctx.fillStyle = furrowLightHex;
        ctx.fillRect(0, y + 2.5, size, 2);
    }

    for (let i = 0; i < 550; i++) {
        const x = (i * 47) % size;
        const y = (i * 83) % size;
        ctx.fillStyle = i % 2 === 0 ? furrowDarkHex : furrowLightHex;
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}

function createBarnWoodTex(baseHex, plankHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 10) {
        ctx.fillStyle = plankHex;
        ctx.fillRect(x, 0, 2, size);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(x + 2, 0, 2, size);
    }

    // קורות חיזוק לבנות באלכסון ובמסגרת
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, size, 6);
    ctx.fillRect(0, size - 6, size, 6);
    ctx.fillRect(0, 0, 5, size);
    ctx.fillRect(size - 5, 0, 5, size);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}
