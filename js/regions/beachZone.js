import * as THREE from 'three';

let cachedBeachAssets = null;
const _dummy = new THREE.Object3D();
const _palmGroup = new THREE.Object3D();
const _frondGroup = new THREE.Object3D();
const _childDummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createRichSandTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#e7c66b';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 12; i++) {
        const px = (i * 103) % size;
        const py = (i * 157) % size;
        const rad = 40 + (i % 4) * 16;
        const grad = ctx.createRadialGradient(px, py, 6, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(196, 154, 62, 0.24)' : 'rgba(255, 238, 174, 0.26)');
        grad.addColorStop(1, 'rgba(231, 198, 107, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    }

    for (let y = 0; y < size; y += 22) {
        ctx.beginPath();
        for (let x = 0; x <= size; x += 8) {
            const waveY = y + Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 2.5;
            if (x === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
        }
        ctx.strokeStyle = 'rgba(182, 140, 52, 0.14)';
        ctx.lineWidth = 2.0;
        ctx.stroke();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 5;
        if (t === 0) ctx.fillStyle = 'rgba(156, 118, 44, 0.42)';
        else if (t === 1) ctx.fillStyle = 'rgba(255, 248, 224, 0.6)';
        else ctx.fillStyle = 'rgba(210, 172, 78, 0.35)';
        ctx.fillRect(x, y, 1.5, 1.5);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(1.5, 1.5);
    return mapTex;
}

function getBeachAssets() {
    if (cachedBeachAssets) return cachedBeachAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const mapTex = createRichSandTexture();
    const sandMat = markShared(new THREE.MeshLambertMaterial({ map: mapTex }));

    const palmSegGeo = markShared(new THREE.CylinderGeometry(0.28, 0.42, 1.65, 7));
    const coconutGeo = markShared(new THREE.SphereGeometry(0.28, 6, 6));
    const palmTrunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x6d4c33, flatShading: true }));
    const palmLeafMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32 }));
    const palmLeafLightMat = markShared(new THREE.MeshLambertMaterial({ color: 0x3d9140 }));
    const coconutMat = markShared(new THREE.MeshLambertMaterial({ color: 0x4e342e }));

    cachedBeachAssets = {
        unitBox, unitPlane, sandMat,
        palmSegGeo, coconutGeo, palmTrunkMat, palmLeafMat, palmLeafLightMat, coconutMat
    };
    return cachedBeachAssets;
}

function beachHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

export function buildBeachSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getBeachAssets();
    const seed = gx * 41.7 + gz * 89.3 + idx * 17.1;

    const sand = new THREE.Mesh(a.unitPlane, a.sandMat);
    sand.scale.set(75, 75, 1);
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(bx, 0.06, bz);
    group.add(sand);
