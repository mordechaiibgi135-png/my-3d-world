import * as THREE from 'three';

let cachedVillaAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createVillaFacadeTex(wallHex, baseStoneHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 128, 128);

    // פס אבן תחתון עדין
    ctx.fillStyle = baseStoneHex;
    ctx.fillRect(0, 106, 128, 22);

    // פחות חלונות — 2 חלונות רחבים ומרווחים בלבד
    [22, 74].forEach(x => {
        const y = 34;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(x - 2, y - 2, 36, 40);
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(x, y, 32, 36);
        ctx.fillStyle = '#2d5282';
        ctx.fillRect(x + 3, y + 3, 12, 30);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);
    return tex;
}

function createBrightForestGrassTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#5bb450';
    ctx.fillRect(0, 0, 128, 128);

    for (let i = 0; i < 180; i++) {
        const x = (i * 47) % 126;
        const y = (i * 83) % 126;
        ctx.fillStyle = i % 2 === 0 ? '#68c15c' : '#4fa345';
        ctx.fillRect(x, y, 3, 3);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}

function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.34, 2.6, 5));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(1.85));

    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: createBrightForestGrassTex() }));
    const pathMat = markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
    const trimMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const whiteTrimMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));

    const wallMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#f8fafc', '#cbd5e1') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#fef3c7', '#d6c7b2') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#f1f5f9', '#94a3b8') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#fdf2f8', '#cbd5e1') }))
    ];

    const roofMats = [
        markShared(new THREE.MeshLambertMaterial({ color: 0x991b1b })),
        markShared(new THREE.MeshLambertMaterial({ color: 0x9a3412 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0x1e3a8a })),
        markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }))
    ];

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const crownMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));

    cachedVillaAssets = {
        unitBox, unitPlane, cylGeo, trunkGeo, crownGeo,
        grassMat, pathMat, trimMat, whiteTrimMat,
        wallMats, roofMats, trunkMat, crownMat
    };
    return cachedVillaAssets;
}
