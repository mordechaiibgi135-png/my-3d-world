import * as THREE from 'three';

let cachedRuralAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת שדה כפרי טבעי (ירוק-זהוב עשיר בסגנון היער והפרדסים)
function createRuralMeadowTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#477829';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(56, 98, 32, 0.50)' : 'rgba(98, 146, 52, 0.42)');
        grad.addColorStop(1, 'rgba(71, 120, 41, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(48, 86, 26, 0.70)';
        else if (t === 1) ctx.fillStyle = 'rgba(116, 164, 62, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(88, 138, 46, 0.65)';
        else ctx.fillStyle = 'rgba(60, 104, 34, 0.60)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

// טקסטורת תלמים חרושים לשדות חקלאיים (אדמה או חיטה זהובה)
function createPlowedFieldTex(baseHex, furrowDarkHex, furrowLightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const rowH = 8;
    for (let y = 0; y < size; y += rowH) {
        ctx.fillStyle = furrowDarkHex;
        ctx.fillRect(0, y, size, 3);
        ctx.fillStyle = furrowLightHex;
        ctx.fillRect(0, y + 3, size, 2);
    }

    for (let i = 0; i < 400; i++) {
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

// טקסטורת קיר אסם עץ כפרי
function createBarnWoodTex(baseHex, plankHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 12) {
        ctx.fillStyle = plankHex;
        ctx.fillRect(x, 0, 2, size);
    }

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, size, 6);
    ctx.fillRect(0, size - 6, size, 6);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}
