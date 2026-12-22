import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת דשא חקלאית בגוון ירוק טבעי ועמוק (לא בהיר ולא צעקני)
function createOrchardGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#2b5c22';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(30, 68, 22, 0.55)' : 'rgba(56, 110, 44, 0.42)');
        grad.addColorStop(1, 'rgba(43, 92, 34, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(24, 56, 18, 0.75)';
        else if (t === 1) ctx.fillStyle = 'rgba(64, 120, 50, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(50, 102, 38, 0.65)';
        else ctx.fillStyle = 'rgba(34, 76, 26, 0.65)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function getOrchardAssets() {
    if (cachedOrchardAssets) return cachedOrchardAssets;

    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: createOrchardGrassTexture() }));

    // עץ בסגנון הרגיל והנקי של המשחק (גזע + DodecahedronGeometry רגיל)
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.36, 2.6, 5));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(2.0));
    const fruitGeo = markShared(new THREE.SphereGeometry(0.22, 6, 5));

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const crownMat = markShared(new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }));
    const fruitMat = markShared(new THREE.MeshLambertMaterial({ color: 0xffffff }));

    const leafShades = [0x1b5e20, 0x2e7d32, 0x256b29];
    const fruitTypes = [0xf97316, 0xeab308, 0xdc2626];

    cachedOrchardAssets = {
        unitPlane, grassMat, trunkGeo, crownGeo, fruitGeo,
        trunkMat, crownMat, fruitMat, leafShades, fruitTypes
    };
    return cachedOrchardAssets;
}

function orchardHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}
