import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת דשא כהה ועמוקה יותר (עדיין בהירה מיער האורנים #173322)
function createMidVillaGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#285923';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(26, 64, 23, 0.55)' : 'rgba(54, 112, 47, 0.42)');
        grad.addColorStop(1, 'rgba(40, 89, 35, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(22, 54, 19, 0.75)';
        else if (t === 1) ctx.fillStyle = 'rgba(62, 124, 54, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(48, 102, 42, 0.65)';
        else ctx.fillStyle = 'rgba(32, 74, 28, 0.65)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טקסטורת קיר עשירה ובולטת יותר: חיפוי לבנים/אבן מדורג, פס בסיס כהה וקרניז עליון
function createSubtleWallTex(baseHex, blockAltHex, mortarHex, baseStoneHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // חיפוי אבני קיר מדורגות ובולטות ללא חלונות
    const rowH = 16;
    const colW = 32;
    for (let r = 0; r < 6; r++) {
        const y = 8 + r * rowH;
        const offset = (r % 2) * (colW * 0.5);
        for (let col = -1; col < 5; col++) {
            const x = offset + col * colW;
            ctx.fillStyle = (r + col) % 2 === 0 ? baseHex : blockAltHex;
            ctx.fillRect(x + 1, y + 1, colW - 2, rowH - 2);
            ctx.strokeStyle = mortarHex;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 0.5, y + 0.5, colW - 1, rowH - 1);
        }
    }

    // קרניז עליון מודגש מתחת לגג
    ctx.fillStyle = mortarHex;
    ctx.fillRect(0, 0, size, 8);

    // פס בסיס אבן בולט בתחתית הקיר
    ctx.fillStyle = baseStoneHex;
    ctx.fillRect(0, 104, size, 24);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, 104, size, 2.5);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createDenseRoofTilesTex(baseHex, darkHex, highlightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const rowH = 8;
    const colW = 8;
    for (let y = 0; y < size; y += rowH) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + rowH - 2, size, 2);
        ctx.fillStyle = highlightHex;
        ctx.fillRect(0, y, size, 1.5);

        const offset = ((y / rowH) % 2) * (colW * 0.5);
        for (let x = -colW; x < size + colW; x += colW) {
            ctx.fillStyle = darkHex;
            ctx.fillRect(x + offset, y, 1.5, rowH);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.2, 1.2);
    return tex;
}
function createGableRoofGeo() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0, 1);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    geo.translate(0, 0, -0.5);
    return geo;
}

function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const gableRoofGeo = markShared(createGableRoofGeo());

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.18, 0.3, 2.5, 5));
    const pineTierGeo = markShared(new THREE.ConeGeometry(1.0, 1.0, 6));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.7));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.2, 7));

    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 5));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));

    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: createMidVillaGrassTexture() }));
    const flatRoofMat = markShared(new THREE.MeshLambertMaterial({ color: 0x475569 }));
    const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const sharedBulbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const wallMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createSubtleWallTex('#f8fafc', '#e2e8f0', '#94a3b8', '#64748b') })),
        markShared(new THREE.MeshLambertMaterial({ map: createSubtleWallTex('#fef3c7', '#fde68a', '#b45309', '#92400e') })),
        markShared(new THREE.MeshLambertMaterial({ map: createSubtleWallTex('#f1f5f9', '#cbd5e1', '#64748b', '#475569') })),
        markShared(new THREE.MeshLambertMaterial({ map: createSubtleWallTex('#fae8ff', '#f3e8ff', '#9333ea', '#6b21a8') }))
    ];

    const roofMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#b91c1c', '#6b0f0f', '#dc2626') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#9a3412', '#4a1605', '#c2410c') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#1e3a8a', '#0f1d4a', '#2563eb') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#334155', '#141c26', '#475569') }))
    ];

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c4033 }));
    const pineMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));
    const oakMat = markShared(new THREE.MeshLambertMaterial({ color: 0x3f8f47, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1b5e20, flatShading: true }));

    cachedVillaAssets = {
        unitBox, unitPlane, gableRoofGeo, trunkGeo, pineTierGeo, oakCrownGeo, cypressCrownGeo,
        poleGeo, bulbGeo, grassMat, flatRoofMat, poleMat, sharedBulbMat,
        wallMats, roofMats, trunkMat, pineMat, oakMat, cypressMat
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

function addVariedTree(group, x, z, treeType, a) {
    const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
    trunk.position.set(x, 1.25, z);
    group.add(trunk);

    if (treeType === 0) {
        const crown = new THREE.Mesh(a.oakCrownGeo, a.oakMat);
        crown.position.set(x, 3.35, z);
        group.add(crown);
    } else if (treeType === 1) {
        [
            { y: 2.8, r: 1.8, h: 2.1 },
            { y: 4.1, r: 1.35, h: 1.9 },
            { y: 5.3, r: 0.9, h: 1.6 }
        ].forEach(tier => {
            const cone = new THREE.Mesh(a.pineTierGeo, a.pineMat);
            cone.scale.set(tier.r, tier.h, tier.r);
            cone.position.set(x, tier.y, z);
            group.add(cone);
        });
    } else {
        const cypress = new THREE.Mesh(a.cypressCrownGeo, a.cypressMat);
        cypress.position.set(x, 3.9, z);
        group.add(cypress);
    }
}

function addVillaHouse(group, colliders, x, z, w, h, d, wallMat, roofMat, isFlat, rotateRoof90, a) {
    addBox(group, colliders, a.unitBox, x, h * 0.5, z, w, h, d, wallMat, true);

    if (isFlat) {
        addBox(group, colliders, a.unitBox, x, h + 0.2, z, w + 0.55, 0.4, d + 0.55, a.flatRoofMat, false);
    } else {
        const roof = new THREE.Mesh(a.gableRoofGeo, roofMat);
        const roofH = Math.min(w, d) * 0.34;
        if (rotateRoof90) {
            roof.scale.set(d + 0.65, roofH, w + 0.65);
            roof.rotation.y = Math.PI / 2;
        } else {
            roof.scale.set(w + 0.65, roofH, d + 0.65);
        }
        roof.position.set(x, h, z);
        group.add(roof);
    }
}
function addVillaStreetLamps(group, lamps, bx, bz, a) {
    const lampDefs = [
        { x: bx - 31.5, z: bz - 14, dx: -1, dz: 0 },
        { x: bx + 31.5, z: bz + 14, dx:  1, dz: 0 },
        { x: bx + 14, z: bz - 31.5, dx:  0, dz: -1 },
        { x: bx - 14, z: bz + 31.5, dx:  0, dz:  1 }
    ];

    const polesIM = new THREE.InstancedMesh(a.poleGeo, a.poleMat, lampDefs.length);
    const armsIM = new THREE.InstancedMesh(a.unitBox, a.poleMat, lampDefs.length);
    const bulbsIM = new THREE.InstancedMesh(a.bulbGeo, a.sharedBulbMat, lampDefs.length);
    const armLen = 1.6;

    for (let i = 0; i < lampDefs.length; i++) {
        const l = lampDefs[i];
        _dummy.rotation.set(0, 0, 0);

        _dummy.position.set(l.x, 3.18, l.z);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        polesIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(l.x + l.dx * (armLen * 0.5), 6.18, l.z + l.dz * (armLen * 0.5));
        _dummy.scale.set(l.dx !== 0 ? armLen : 0.12, 0.12, l.dz !== 0 ? armLen : 0.12);
        _dummy.updateMatrix();
        armsIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(l.x + l.dx * (armLen - 0.15), 6.08, l.z + l.dz * (armLen - 0.15));
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        bulbsIM.setMatrixAt(i, _dummy.matrix);
    }
    group.add(polesIM, armsIM, bulbsIM);
    if (lamps && !lamps.includes(a.sharedBulbMat)) lamps.push(a.sharedBulbMat);
}

export function buildVillasSlot(group, colliders, lamps, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    const slotType = (Math.abs(gx * 3 + gz * 5) + idx) % 5;

    const grass = new THREE.Mesh(a.unitPlane, a.grassMat);
    grass.scale.set(75, 75, 1);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(bx, 0.04, bz);
    group.add(grass);

    addVillaStreetLamps(group, lamps, bx, bz, a);

    if (slotType === 0) {
        [
            [-19, -17, 9.2, 3.8, 7.6, false, false],
            [2,   -13, 8.4, 3.6, 7.2, true,  false],
            [18,  -19, 9.0, 3.9, 8.0, false, true],
            [-16,  14, 8.8, 3.7, 7.4, true,  false],
            [4,    18, 9.5, 4.0, 7.8, false, false],
            [20,   11, 8.2, 3.6, 7.2, false, true]
        ].forEach(([ox, oz, w, h, d, isFlat, rot90], sIdx) => {
            addVillaHouse(group, colliders, bx + ox, bz + oz, w, h, d, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx) % 4], isFlat, rot90, a);
        });
        [[-8, -3], [11, -1], [-24, 1], [15, 22], [-7, 23]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, i % 3, a));

    } else if (slotType === 1) {
        [
            [16,  -17, 8.6, 3.7, 7.4, true,  false],
            [-3,  -8,  8.8, 3.8, 7.6, false, true],
            [-18,  15, 9.2, 3.7, 7.5, true,  false],
            [3,    19, 8.5, 3.6, 7.2, false, false],
            [19,   13, 9.0, 3.9, 7.8, false, true]
        ].forEach(([ox, oz, w, h, d, isFlat, rot90], sIdx) => {
            addVillaHouse(group, colliders, bx + ox, bz + oz, w, h, d, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx + 1) % 4], isFlat, rot90, a);
        });
        addBox(group, colliders, a.unitBox, bx - 16, 1.85, bz - 15, 10.2, 3.7, 8.0, a.wallMats[idx % 4]);
        addVillaHouse(group, colliders, bx - 16, bz - 15, 7.2, 6.2, 6.0, a.wallMats[idx % 4], a.roofMats[idx % 4], false, false, a);
        [[-18, 1], [12, 1], [2, -21], [-7, 11], [23, -3]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, i % 3, a));

    } else if (slotType === 2) {
        [
            [-17, -18, 8.0, 3.8, 9.2, false, true],
            [4,   -15, 9.4, 3.7, 7.5, false, false],
            [20,  -8,  8.2, 3.6, 8.8, true,  true],
            [-19,  8,  8.6, 3.8, 7.6, false, false],
            [-2,   16, 9.0, 3.7, 7.4, true,  false],
            [17,   18, 8.4, 3.9, 9.0, false, true]
        ].forEach(([ox, oz, w, h, d, isFlat, rot90], sIdx) => {
            addVillaHouse(group, colliders, bx + ox, bz + oz, w, h, d, a.wallMats[(idx + sIdx + 1) % 4], a.roofMats[(idx + sIdx) % 4], isFlat, rot90, a);
        });
        [[-6, -3], [9, 4], [-11, 21], [15, -21], [-24, -5]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, (i + 1) % 3, a));

    } else if (slotType === 3) {
        [
            [-18, -16, 9.2, 3.8, 7.6, false, false],
            [15,  -19, 8.6, 3.7, 7.4, false, true],
            [-20,  11, 8.8, 3.6, 7.5, true,  false],
            [2,    18, 9.4, 3.8, 7.8, false, false],
            [19,   14, 8.4, 3.7, 7.2, true,  true]
        ].forEach(([ox, oz, w, h, d, isFlat, rot90], sIdx) => {
            addVillaHouse(group, colliders, bx + ox, bz + oz, w, h, d, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx + 2) % 4], isFlat, rot90, a);
        });
        [[-2, -13], [-7, 2], [9, -1], [23, -3], [-10, 22]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, i % 3, a));

    } else {
        [
            [-15, -19, 9.0, 3.7, 7.6, false, false],
            [17,  -15, 8.5, 3.8, 7.4, true,  false],
            [-4,  -4,  9.4, 3.9, 7.8, false, true],
            [18,   4,  8.4, 3.6, 7.2, false, false],
            [-18,  16, 9.2, 3.7, 7.6, true,  false],
            [9,    19, 8.8, 3.8, 7.5, false, true]
        ].forEach(([ox, oz, w, h, d, isFlat, rot90], sIdx) => {
            addVillaHouse(group, colliders, bx + ox, bz + oz, w, h, d, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx) % 4], isFlat, rot90, a);
        });
        [[3, -19], [-21, -2], [-5, 13], [23, 18], [8, -7]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, (i + 2) % 3, a));
    }
}
