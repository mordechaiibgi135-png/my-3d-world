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

    // פס בסיס עדין בתחתית הקיר
    ctx.fillStyle = baseStoneHex;
    ctx.fillRect(0, 108, 128, 20);

    // חלונות נקיים ומעודנים בסגנון שאר המבנים
    [24, 76].forEach(x => {
        const y = 38;
        ctx.fillStyle = '#334155';
        ctx.fillRect(x, y, 28, 24);
        ctx.fillStyle = '#475569';
        ctx.fillRect(x + 2, y + 2, 11, 20);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.34, 2.6, 5));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(1.85));

    // דשא בהיר וחלק בדיוק כמו של היער וללא מסגרת למשבצת
    const grassMat = markShared(new THREE.MeshLambertMaterial({ color: 0x62b656 }));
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
        unitBox, unitPlane, trunkGeo, crownGeo,
        grassMat, pathMat, trimMat, whiteTrimMat,
        wallMats, roofMats, trunkMat, crownMat
    };
    return cachedVillaAssets;
}

function addBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addTree(group, x, z, a) {
    const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
    trunk.position.set(x, 1.3, z);
    const crown = new THREE.Mesh(a.crownGeo, a.crownMat);
    crown.position.set(x, 3.6, z);
    group.add(trunk, crown);
}

function addVillaStructure(group, colliders, x, z, w, h, d, wallMat, roofMat, isFlat, a) {
    addBox(group, colliders, a.unitBox, x, h * 0.5, z, w, h, d, wallMat);
    if (isFlat) {
        addBox(group, colliders, a.unitBox, x, h + 0.3, z, w + 0.8, 0.6, d + 0.8, a.trimMat, false);
    } else {
        addBox(group, colliders, a.unitBox, x, h + 0.45, z, w + 0.9, 0.9, d + 0.9, roofMat, false);
        addBox(group, colliders, a.unitBox, x, h + 1.25, z, w * 0.68, 0.7, d * 0.68, roofMat, false);
    }
}
