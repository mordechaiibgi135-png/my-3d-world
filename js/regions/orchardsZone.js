import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת דשא פשוטה ונקייה (בפלטת צבעים טבעית וחיה שמבליטה את עצי ההדר)
function createOrchardGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#467e36';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(57, 105, 43, 0.45)' : 'rgba(88, 150, 70, 0.38)');
        grad.addColorStop(1, 'rgba(70, 126, 54, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1600; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(48, 92, 36, 0.6)';
        else if (t === 1) ctx.fillStyle = 'rgba(98, 162, 78, 0.48)';
        else ctx.fillStyle = 'rgba(78, 136, 60, 0.52)';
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
    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));

    const grassMat = markShared(new THREE.MeshStandardMaterial({
        map: createOrchardGrassTexture(),
        roughness: 0.92
    }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.36, 2.6, 6));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(2.05, 0));
    const fruitGeo = markShared(new THREE.SphereGeometry(0.23, 7, 6));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 }));
    const crownMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, flatShading: true }));
    const fruitMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42 }));

    const woodLightMat = markShared(new THREE.MeshStandardMaterial({ color: 0xc29363, roughness: 0.85 }));
    const darkMetalMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.4 }));
    const tankSilverMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.35, metalness: 0.45 }));
    const canopyMat = markShared(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.88 }));

    const leafShades = [0x266b2a, 0x2e7d32, 0x1f5c23];
    const fruitTypes = [0xf97316, 0xfacc15, 0xdc2626];

    cachedOrchardAssets = {
        unitPlane, unitBox, cylGeo, grassMat, trunkGeo, crownGeo, fruitGeo,
        trunkMat, crownMat, fruitMat, woodLightMat, darkMetalMat, tankSilverMat, canopyMat,
        leafShades, fruitTypes
    };
    return cachedOrchardAssets;
}

function orchardHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

function buildBatchedInstances(group, geo, mat, items, colors = null) {
    if (!items || items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        _dummy.position.set(it.x, it.y, it.z);
        _dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
        _dummy.scale.set(it.sx, it.sy, it.sz);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
        if (colors && colors[i]) im.setColorAt(i, colors[i]);
    }
    group.add(im);
}
