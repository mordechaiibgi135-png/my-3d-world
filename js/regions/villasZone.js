import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createBrightVillaGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#4c913d';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(60, 122, 47, 0.50)' : 'rgba(98, 173, 80, 0.40)');
        grad.addColorStop(1, 'rgba(76, 145, 61, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(54, 112, 42, 0.70)';
        else if (t === 1) ctx.fillStyle = 'rgba(108, 184, 88, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(88, 160, 71, 0.65)';
        else ctx.fillStyle = 'rgba(65, 130, 52, 0.60)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function createSubtleWallTex(baseHex, accentHex, baseStoneHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = accentHex;
    for (let y = 0; y < 104; y += 16) {
        ctx.fillRect(0, y, size, 1.5);
    }

    for (let i = 0; i < 320; i++) {
        const x = (i * 53) % size;
        const y = (i * 97) % 104;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.04)';
        ctx.fillRect(x, y, 2, 2);
    }

    ctx.fillStyle = baseStoneHex;
    ctx.fillRect(0, 106, size, 22);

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

    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: createBrightVillaGrassTexture() }));
    const flatRoofMat = markShared(new THREE.MeshLambertMaterial({ color: 0x475569 }));
    const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const sharedBulbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const wallMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createSubtleWallTex('#f8fafc', '#eef2f6', '#cbd5e1') })),
        markShared(new THREE.MeshLambertMaterial({ map: createSubtleWallTex('#fef3c7', '#fde68a', '#d6c7b2') })),
        markShared(new THREE.MeshLambertMaterial({ map: createSubtleWallTex('#f1f5f9', '#e2e8f0', '#94a3b8') })),
        markShared(new THREE.MeshLambertMaterial({ map: createSubtleWallTex('#fdf2f8', '#fce7f3', '#cbd5e1') }))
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
        // 1. 6 וילות קטנות בשתי שורות מרווחות
        [
            [-18, -15, false], [0, -15, true], [18, -15, false],
            [-18, 15, true],  [0, 15, false], [18, 15, false]
        ].forEach(([ox, oz, isFlat], sIdx) => {
            addVillaHouse(group, colliders, bx + ox, bz + oz, 8.8, 3.7, 7.6, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx) % 4], isFlat, false, a);
        });
        [[-9, 0], [9, 0], [-25, 0], [25, 0]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, i % 3, a));

    } else if (slotType === 1) {
        // 2. 5 וילות קטנות + בית דו-קומתי אחד מדורג
        [
            [-17.5, -16, false], [17.5, -16, true],
            [-17.5, 16, true],   [0, 16, false], [17.5, 16, false]
        ].forEach(([ox, oz, isFlat], sIdx) => {
            addVillaHouse(group, colliders, bx + ox, bz + oz, 8.6, 3.6, 7.4, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx + 1) % 4], isFlat, false, a);
        });
        // וילה דו-קומתית קטנה במרכז-צפון
        addBox(group, colliders, a.unitBox, bx, 1.85, bz - 15, 10.2, 3.7, 8.0, a.wallMats[idx % 4]);
        addVillaHouse(group, colliders, bx, bz - 15, 7.2, 6.2, 6.0, a.wallMats[idx % 4], a.roofMats[idx % 4], false, false, a);
        [[-14, 0], [0, 0], [14, 0]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, i % 3, a));

    } else if (slotType === 2) {
        // 3. 6 וילות קטנות עם גגות מסובבים 90 מעלות ושילוב גג שטוח
        [
            [-18, -15, false], [0, -15, false], [18, -15, true],
            [-18, 15, false],  [0, 15, true],  [18, 15, false]
        ].forEach(([ox, oz, isFlat], sIdx) => {
            addVillaHouse(group, colliders, bx + ox, bz + oz, 7.6, 3.8, 9.2, a.wallMats[(idx + sIdx + 1) % 4], a.roofMats[(idx + sIdx) % 4], isFlat, true, a);
        });
        [[-9, -2], [9, 2], [-25, 2], [25, -2]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, (i + 1) % 3, a));

    } else if (slotType === 3) {
        // 4. 5 וילות קטנות סביב חורשה מרכזית
        [
            [-17, -16, false], [17, -16, false],
            [-18, 16, true],   [0, 16, false], [18, 16, true]
        ].forEach(([ox, oz, isFlat], sIdx) => {
            addVillaHouse(group, colliders, bx + ox, bz + oz, 9.0, 3.8, 7.6, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx + 2) % 4], isFlat, false, a);
        });
        [[0, -16], [-10, 0], [10, 0], [-24, 0], [24, 0]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, i % 3, a));

    } else {
        // 5. 6 וילות קטנות מפוזרות ב-3 שורות מדורגות
        [
            [-16, -18, false], [14, -18, true],
            [-2, 0, false],    [19, 0, false],
            [-17, 18, true],   [12, 18, false]
        ].forEach(([ox, oz, isFlat], sIdx) => {
            addVillaHouse(group, colliders, bx + ox, bz + oz, 9.2, 3.7, 7.6, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx) % 4], isFlat, sIdx % 2 === 1, a);
        });
        [[0, -18], [-19, 0], [-2, 18], [24, -10], [-24, 10]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, (i + 2) % 3, a));
    }
}
