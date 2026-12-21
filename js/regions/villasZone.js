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
export function buildVillasSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    const slotType = (Math.abs(gx * 3 + gz * 5) + idx) % 5;

    // דשא בהיר על כל התת-משבצת (75x75) ללא מסגרת, מתחת לכבישים (0.16)
    const base = new THREE.Mesh(a.unitPlane, a.grassMat);
    base.scale.set(75, 75, 1);
    base.rotation.x = -Math.PI / 2;
    base.position.set(bx, 0.06, bz);
    group.add(base);

    if (slotType === 0) {
        // 1. 4 וילות מרווחות בפינות + שבילי אבן מצטלבים
        const pathH = new THREE.Mesh(a.unitPlane, a.pathMat);
        pathH.scale.set(56, 4.2, 1); pathH.rotation.x = -Math.PI / 2; pathH.position.set(bx, 0.09, bz);
        const pathV = new THREE.Mesh(a.unitPlane, a.pathMat);
        pathV.scale.set(4.2, 56, 1); pathV.rotation.x = -Math.PI / 2; pathV.position.set(bx, 0.09, bz);
        group.add(pathH, pathV);

        [[-15.5, -15.5], [15.5, -15.5], [-15.5, 15.5], [15.5, 15.5]].forEach(([ox, oz], sIdx) => {
            addVillaStructure(group, colliders, bx + ox, bz + oz, 15, 5.2, 12.5, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx) % 4], false, a);
        });
        [[-25, -5], [25, 5], [-5, 25], [5, -25]].forEach(([tx, tz]) => addTree(group, bx + tx, bz + tz, a));

    } else if (slotType === 1) {
        // 2. 2 וילות דו-קומתיות מדורגות + חורשה ירוקה בחזית
        [-16, 16].forEach((ox, sIdx) => {
            const wMat = a.wallMats[(idx + sIdx) % 4];
            const rMat = a.roofMats[(idx + sIdx) % 4];
            addVillaStructure(group, colliders, bx + ox, bz - 12, 18, 5.0, 13, wMat, rMat, true, a);
            addVillaStructure(group, colliders, bx + ox, bz - 12, 12.5, 8.6, 9.5, wMat, rMat, false, a);
        });
        [[-18, 12], [-6, 15], [6, 12], [18, 15], [-22, 22], [22, 22]].forEach(([tx, tz]) => addTree(group, bx + tx, bz + tz, a));

    } else if (slotType === 2) {
        // 3. שכונת וילות מודרניות (גגות שטוחים ישרים וקרניז אפור)
        [[-15.5, -15.5], [15.5, -15.5], [-15.5, 15.5], [15.5, 15.5]].forEach(([ox, oz], sIdx) => {
            const wMat = a.wallMats[(idx + sIdx) % 4];
            addVillaStructure(group, colliders, bx + ox, bz + oz, 15.5, 5.0, 12.5, wMat, null, true, a);
            addVillaStructure(group, colliders, bx + ox - 2, bz + oz, 9.5, 8.2, 8.5, a.whiteTrimMat, null, true, a);
        });
        [[0, -16], [0, 16], [-16, 0], [16, 0]].forEach(([tx, tz]) => addTree(group, bx + tx, bz + tz, a));

    } else if (slotType === 3) {
        // 4. 3 וילות עם רחבת הליכה מרוצפת ביניהן
        const path = new THREE.Mesh(a.unitPlane, a.pathMat);
        path.scale.set(52, 5.0, 1); path.rotation.x = -Math.PI / 2; path.position.set(bx, 0.09, bz + 2);
        group.add(path);

        [-15.5, 15.5].forEach((ox, sIdx) => {
            addVillaStructure(group, colliders, bx + ox, bz - 13, 16.5, 5.4, 13, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx + 1) % 4], false, a);
        });
        addVillaStructure(group, colliders, bx, bz + 16, 20, 5.2, 12.5, a.wallMats[(idx + 2) % 4], a.roofMats[idx % 4], false, a);
        [[-20, 16], [20, 16], [0, -14]].forEach(([tx, tz]) => addTree(group, bx + tx, bz + tz, a));

    } else {
        // 5. וילה מרכזית רחבה + 2 וילות צדדיות
        addVillaStructure(group, colliders, bx, bz - 14, 24, 5.6, 13.5, a.wallMats[idx % 4], a.roofMats[idx % 4], false, a);
        addVillaStructure(group, colliders, bx - 15.5, bz + 14.5, 14.5, 5.0, 11.5, a.wallMats[(idx + 1) % 4], a.roofMats[(idx + 2) % 4], false, a);
        addVillaStructure(group, colliders, bx + 15.5, bz + 14.5, 14.5, 5.0, 11.5, a.wallMats[(idx + 2) % 4], a.roofMats[(idx + 3) % 4], false, a);
        [[-22, -14], [22, -14], [0, 14.5]].forEach(([tx, tz]) => addTree(group, bx + tx, bz + tz, a));
    }
}
