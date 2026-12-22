import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת דשא כסוח עם פסי שורות ברורים לאורך הפרדס
function createOrchardGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#2b5c22';
    ctx.fillRect(0, 0, size, size);

    // פסי דשא כסוח ברורים לאורך שורות העצים
    const stripeW = 32;
    for (let x = 0; x < size; x += stripeW) {
        const isLightStripe = (x / stripeW) % 2 === 0;
        ctx.fillStyle = isLightStripe ? 'rgba(62, 122, 48, 0.45)' : 'rgba(22, 52, 16, 0.38)';
        ctx.fillRect(x, 0, stripeW, size);

        // קו הפרדה עדין בין פס לפס
        ctx.fillStyle = 'rgba(18, 44, 14, 0.30)';
        ctx.fillRect(x, 0, 1.5, size);
    }

    // גבעולי דשא קצוצים עדינים
    for (let i = 0; i < 1800; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(20, 48, 15, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(72, 134, 56, 0.42)';
        else ctx.fillStyle = 'rgba(46, 96, 36, 0.50)';
        ctx.fillRect(x, y, 1.5, 2.5);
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
