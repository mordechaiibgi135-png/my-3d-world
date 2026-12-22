import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת דשא מטעים רעננה ובהירה-זהובה עם פסי תלמים רכים ועשבי שדה
function createOrchardMeadowTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#538f32';
    ctx.fillRect(0, 0, size, size);

    // פסי דשא חקלאי עדינים לאורך שורות המטע
    for (let x = 0; x < size; x += 32) {
        ctx.fillStyle = (x / 32) % 2 === 0 ? 'rgba(132, 189, 74, 0.22)' : 'rgba(56, 107, 32, 0.20)';
        ctx.fillRect(x, 0, 32, size);
    }

    // כתמי עשב בהירים וטבעיים
    for (let i = 0; i < 14; i++) {
        const px = (i * 97 + 23) % size;
        const py = (i * 151 + 41) % size;
        const rad = 28 + (i % 4) * 12;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(148, 204, 86, 0.36)' : 'rgba(62, 118, 36, 0.34)');
        grad.addColorStop(1, 'rgba(83, 143, 50, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    // גבעולי עשב דקים ובהירים
    for (let i = 0; i < 1800; i++) {
        const x = (i * 137 + Math.sin(i * 0.8) * 31 + size) % size;
        const y = (i * 263 + Math.cos(i * 1.2) * 31 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(163, 217, 98, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(60, 115, 34, 0.55)';
        else ctx.fillStyle = 'rgba(115, 172, 66, 0.50)';
        ctx.fillRect(x, y, 2.0, 2.5);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function getOrchardAssets() {
    if (cachedOrchardAssets) return cachedOrchardAssets;

    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: createOrchardMeadowTexture() }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.24, 0.38, 2.2, 6));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(2.0, 1));
    const fruitGeo = markShared(new THREE.SphereGeometry(0.34, 7, 6));

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const crownMat = markShared(new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }));
    const fruitMat = markShared(new THREE.MeshLambertMaterial({ color: 0xffffff }));

    const leafShades = [0x2e7d32, 0x388e3c, 0x2b752f];
    const fruitTypes = [0xff6b00, 0xfacc15, 0xdc2626];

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
