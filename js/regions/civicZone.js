import * as THREE from 'three';

let cachedCivicAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createCivicPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createHelipadTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(42, 34, 10, 60);
    ctx.fillRect(76, 34, 10, 60);
    ctx.fillRect(42, 59, 44, 10);

    return new THREE.CanvasTexture(c);
}

function createClockFaceTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(64, 64, 60, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(61, 24, 6, 42);
    ctx.fillRect(61, 61, 32, 6);

    return new THREE.CanvasTexture(c);
}

function getCivicAssets() {
    if (cachedCivicAssets) return cachedCivicAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 14));
    const domeGeo = markShared(new THREE.SphereGeometry(1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5));

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createCivicPlazaTex(), roughness: 0.85 }));
    const grassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x487a38, roughness: 0.9 }));
    const asphaltMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 }));

    // חומרי מבנים ציבוריים נקיים והרמוניים
    const stoneWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }));
    const stoneCreamMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 0.78 }));
    const stoneSandMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.8 }));
    const trimMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }));
    const glassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.22, metalness: 0.35 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75 }));
    const roofTerracottaMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb34b2e, roughness: 0.78 }));

    // חומרי כוחות הביטחון, הצלה ורכבים
    const policeBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.25 }));
    const fireRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.2 }));
    const emsYellowMat = markShared(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 }));
    const sirenBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 }));
    const sirenRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 0.6 }));
    const darkMetalMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.4 }));
    const goldMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.5 }));

    const helipadMat = markShared(new THREE.MeshStandardMaterial({ map: createHelipadTex(), roughness: 0.8 }));
    const clockMat = markShared(new THREE.MeshStandardMaterial({ map: createClockFaceTex(), roughness: 0.5 }));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const treeMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3d6e29, roughness: 0.78, flatShading: true }));

    cachedCivicAssets = {
        unitBox, unitPlane, cylGeo, domeGeo, plazaMat, grassMat, asphaltMat,
        stoneWhiteMat, stoneCreamMat, stoneSandMat, trimMat, glassMat, roofSlateMat, roofTerracottaMat,
        policeBlueMat, fireRedMat, emsYellowMat, sirenBlueMat, sirenRedMat, darkMetalMat, goldMat,
        helipadMat, clockMat, trunkMat, treeMat
    };
    return cachedCivicAssets;
}
