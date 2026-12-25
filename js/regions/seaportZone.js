import * as THREE from 'three';

let cachedSeaportAssets = null;
const _spDummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createPortConcreteTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 600; i++) {
        const px = (i * 89) % size;
        const py = (i * 157) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
        ctx.fillRect(px, py, 3, 3);
    }

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, size - 4, size - 4);

    for (let y = 0; y < size; y += 32) {
        ctx.fillStyle = (y / 32) % 2 === 0 ? '#eab308' : '#1e293b';
        ctx.fillRect(size - 16, y, 16, 32);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 4);
    return tex;
}

function createPortContainerTex(hex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, 128, 64);

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let x = 6; x < 122; x += 5) ctx.fillRect(x, 4, 2, 56);

    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 124, 60);
    return new THREE.CanvasTexture(c);
}

function getSeaportAssets() {
    if (cachedSeaportAssets) return cachedSeaportAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));
    const bowGeo = markShared(new THREE.ConeGeometry(1, 1, 4));
    bowGeo.rotateY(Math.PI / 4);

    const dockMat = markShared(new THREE.MeshStandardMaterial({ map: createPortConcreteTex(), roughness: 0.85 }));
    const craneRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.3 }));
    const craneYellowMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.3 }));
    const steelDarkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.5 }));
    const hullDarkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 }));
    const hullRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.6 }));
    const deckMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 }));
    const bridgeWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
    const bridgeGlassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b556e, roughness: 0.2, metalness: 0.5 }));
    const warehouseMat = markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.75 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 }));

    const containerMats = ['#b91c1c', '#1d4ed8', '#d97706', '#15803d', '#c2410c'].map(
        col => markShared(new THREE.MeshStandardMaterial({ map: createPortContainerTex(col), roughness: 0.6, metalness: 0.2 }))
    );

    cachedSeaportAssets = {
        unitBox, unitPlane, cylGeo, bowGeo, dockMat, craneRedMat, craneYellowMat, steelDarkMat,
        hullDarkMat, hullRedMat, deckMat, bridgeWhiteMat, bridgeGlassMat,
        warehouseMat, roofSlateMat, containerMats
    };
    return cachedSeaportAssets;
}
