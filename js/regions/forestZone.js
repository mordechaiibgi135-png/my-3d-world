import * as THREE from 'three';

let cachedForestAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createForestGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#173322';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(12, 28, 18, 0.55)' : 'rgba(32, 68, 46, 0.40)');
        grad.addColorStop(1, 'rgba(23, 51, 34, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(10, 22, 14, 0.75)';
        else if (t === 1) ctx.fillStyle = 'rgba(36, 76, 51, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(28, 60, 40, 0.65)';
        else ctx.fillStyle = 'rgba(16, 36, 24, 0.65)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function getForestAssets() {
    if (cachedForestAssets) return cachedForestAssets;

    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const mapTex = createForestGrassTexture();
    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: mapTex }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.18, 0.34, 3.0, 5));
    const tierGeo = markShared(new THREE.ConeGeometry(1.0, 1.0, 6));

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c4033 }));
    const crownMat = markShared(new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }));

    const pineShades = [0x264e36, 0x2f5e41, 0x386b4b];

    cachedForestAssets = { unitPlane, grassMat, trunkGeo, tierGeo, trunkMat, crownMat, pineShades };
    return cachedForestAssets;
}

function hash2D(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

export function buildForestSlot(group, wx, wz, bx, bz, gx, gz) {
    const assets = getForestAssets();

    const grass = new THREE.Mesh(assets.unitPlane, assets.grassMat);
    grass.scale.set(75, 75, 1);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(bx, 0.04, bz);
    group.add(grass);

    const placed = [];
    const cellSeed = gx * 73.1 + gz * 151.7;

    const gridSteps = 11;
    const cellSpan = 58 / gridSteps;
    const startOffset = -29 + cellSpan * 0.5;

    let idx = 0;
    for (let ix = 0; ix < gridSteps; ix++) {
        for (let iz = 0; iz < gridSteps; iz++) {
            idx++;
            const rSkip = hash2D(cellSeed + idx * 7.13);
            if (rSkip < 0.16) continue;

