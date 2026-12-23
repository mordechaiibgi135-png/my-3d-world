import * as THREE from 'three';

let cachedRuralAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת כר דשא ואדמה כפרית חמה וטבעית (ללא פסים צעקניים)
function createRuralMeadowTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#567d38';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 18; i++) {
        const px = (i * 89 + 17) % size;
        const py = (i * 149 + 31) % size;
        const rad = 34 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        if (i % 3 === 0) {
            grad.addColorStop(0, 'rgba(128, 108, 72, 0.32)');
        } else if (i % 3 === 1) {
            grad.addColorStop(0, 'rgba(68, 104, 42, 0.45)');
        } else {
            grad.addColorStop(0, 'rgba(108, 144, 68, 0.38)');
        }
        grad.addColorStop(1, 'rgba(86, 125, 56, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1600; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(62, 94, 38, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(122, 158, 78, 0.45)';
        else ctx.fillStyle = 'rgba(96, 134, 60, 0.5)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

// טקסטורת קורות עץ כפרי לאסמים ומבני משק
function createBarnWoodTex(baseHex, plankHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 12) {
        ctx.fillStyle = plankHex;
        ctx.fillRect(x, 0, 2, size);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}

// טקסטורת טיח ואבן כפרית בהירה ונעימה (ללא חלונות מצוירים)
function createRuralPlasterTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 12; i++) {
        const px = (i * 67 + 19) % size;
        const py = (i * 113 + 29) % size;
        const rad = 20 + (i % 4) * 8;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? darkHex : lightHex);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 400; i++) {
        const x = (i * 73) % size;
        const y = (i * 139) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(150, 130, 105, 0.08)' : 'rgba(255, 255, 255, 0.18)';
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createTerracottaTileTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 8) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + 6, size, 2);
        ctx.fillStyle = lightHex;
        ctx.fillRect(0, y, size, 1.5);
        const off = ((y / 8) % 2) * 4;
        for (let x = -8; x < size + 8; x += 8) ctx.fillRect(x + off, y, 1.5, 8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.5);
    return tex;
}
function createSiloMetalTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 16) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0, y, size, 2.5);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(0, y + 2.5, size, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createHayBaleTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#d9a036';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 650; i++) {
        const x = (i * 43) % size;
        const y = (i * 79) % size;
        ctx.fillStyle = i % 3 === 0 ? '#facc15' : (i % 3 === 1 ? '#b47b1e' : '#eab308');
        ctx.fillRect(x, y, 7, 1.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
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

function getRuralAssets() {
    if (cachedRuralAssets) return cachedRuralAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 14));
    const coneGeo = markShared(new THREE.ConeGeometry(1, 1, 14));
    const gableRoofGeo = markShared(createGableRoofGeo());

    const greenhouseGeo = markShared(new THREE.CylinderGeometry(3.5, 3.5, 20, 12, 1, false, 0, Math.PI));
    greenhouseGeo.rotateZ(Math.PI / 2);
    greenhouseGeo.rotateY(Math.PI / 2);

    const hayBaleGeo = markShared(new THREE.CylinderGeometry(1.05, 1.05, 1.6, 12));
    hayBaleGeo.rotateZ(Math.PI / 2);

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.36, 2.6, 6));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.9, 0));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 8));

    const meadowMat = markShared(new THREE.MeshStandardMaterial({ map: createRuralMeadowTex(), roughness: 0.94 }));
    const dirtPathMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb89f7d, roughness: 0.92 }));
    const wheatMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdca53a, roughness: 0.85 }));
    const cropRowMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b7a2a, roughness: 0.85 }));

    const barnWoodMat = markShared(new THREE.MeshStandardMaterial({ map: createBarnWoodTex('#a83c24', '#7a2512'), roughness: 0.85 }));
    const oakWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0x8d6346, roughness: 0.85 }));
    const trimStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf6efe4, roughness: 0.8 }));
    const siloMetalMat = markShared(new THREE.MeshStandardMaterial({ map: createSiloMetalTex(), roughness: 0.45, metalness: 0.35 }));
    const steelMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.4 }));
    const hayMat = markShared(new THREE.MeshStandardMaterial({ map: createHayBaleTex(), roughness: 0.9 }));
    const greenhouseMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.55, roughness: 0.25, side: THREE.DoubleSide }));

    const houseWallMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createRuralPlasterTex('#f7f2e8', 'rgba(212, 198, 174, 0.25)', 'rgba(255, 255, 255, 0.28)'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createRuralPlasterTex('#f2e6d4', 'rgba(202, 184, 156, 0.25)', 'rgba(255, 250, 240, 0.28)'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createRuralPlasterTex('#ebe0ce', 'rgba(196, 178, 150, 0.25)', 'rgba(255, 248, 238, 0.28)'), roughness: 0.82 }))
    ];
    const houseRoofMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#b53d1c', '#731e09', '#d95834'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#9c3214', '#5e1806', '#c24927'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#475569', '#1e293b', '#64748b'), roughness: 0.78 }))
    ];

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b7324, roughness: 0.78, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e5622, roughness: 0.78, flatShading: true }));

    cachedRuralAssets = {
        unitBox, unitPlane, cylGeo, coneGeo, gableRoofGeo, greenhouseGeo, hayBaleGeo,
        trunkGeo, oakCrownGeo, cypressCrownGeo, meadowMat, dirtPathMat, wheatMat, cropRowMat,
        barnWoodMat, oakWoodMat, trimStoneMat, siloMetalMat, steelMat, hayMat, greenhouseMat,
        houseWallMats, houseRoofMats, trunkMat, oakMat, cypressMat
    };
    return cachedRuralAssets;
}
function buildBatchedInstances(group, geo, mat, items) {
    if (!items || items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        _dummy.position.set(it.x, it.y, it.z);
        _dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
        _dummy.scale.set(it.sx, it.sy, it.sz);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
    }
    group.add(im);
}

function addRuralHouse(group, colliders, footprints, x, z, w, h, d, wallMat, roofMat, rotate90, a) {
    // במת אבן כפרית נקייה מתחת לבית
    const base = new THREE.Mesh(a.unitBox, a.dirtPathMat);
    base.scale.set(w + 1.8, 0.24, d + 2.4);
    base.position.set(x, 0.12, z);
    group.add(base);

    const wall = new THREE.Mesh(a.unitBox, wallMat);
    wall.scale.set(w, h, d);
    wall.position.set(x, 0.24 + h * 0.5, z);
    group.add(wall);
    colliders.push(new THREE.Box3().setFromObject(wall));
    footprints.push({ minX: x - w * 0.5 - 1.5, maxX: x + w * 0.5 + 1.5, minZ: z - d * 0.5 - 1.5, maxZ: z + d * 0.5 + 1.5 });

    // כרכוב בהיר מתחת לגג הרעפים
    const cornice = new THREE.Mesh(a.unitBox, a.trimStoneMat);
    cornice.scale.set(w + 0.5, 0.28, d + 0.5);
    cornice.position.set(x, 0.24 + h + 0.14, z);
    group.add(cornice);

    const roof = new THREE.Mesh(a.gableRoofGeo, roofMat);
    const roofH = Math.min(w, d) * 0.35;
    if (rotate90) {
        roof.scale.set(d + 0.65, roofH, w + 0.65);
        roof.rotation.y = Math.PI / 2;
    } else {
        roof.scale.set(w + 0.65, roofH, d + 0.65);
    }
    roof.position.set(x, 0.24 + h + 0.28, z);
    group.add(roof);
}

export function buildRuralSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getRuralAssets();
    const variant = Math.abs(gx * 3 + gz * 5 + idx) % 5;
    const footprints = [];

    const meadow = new THREE.Mesh(a.unitPlane, a.meadowMat);
    meadow.scale.set(75, 75, 1);
    meadow.rotation.x = -Math.PI / 2;
    meadow.position.set(bx, 0.06, bz);
    group.add(meadow);

    const dirtPads = [];
    const oakBoxes = [];
    const stoneTrims = [];
    const steels = [];
    const silos = [];
    const siloCaps = [];
    const hayBales = [];
    const cropBoxes = [];

    if (variant === 0) {
        // 1. חוות האסם והממגורות הכפרית
        dirtPads.push({ x: bx - 2, y: 0.09, z: bz - 2, rx: -Math.PI / 2, sx: 38, sy: 34, sz: 1 });
        addRuralHouse(group, colliders, footprints, bx - 9, bz - 10, 15.5, 5.4, 10.5, a.barnWoodMat, a.houseRoofMats[0], false, a);

        // זוג ממגורות תבואה כסופות
        [[bx + 4.5, bz - 11, 13.0, 2.7], [bx + 11.2, bz - 11, 11.2, 2.3]].forEach(([sx, sz, sh, sr]) => {
            silos.push({ x: sx, y: sh * 0.5, z: sz, sx: sr, sy: sh, sz: sr });
            siloCaps.push({ x: sx, y: sh + 1.2, z: sz, sx: sr * 1.05, sy: 2.4, sz: sr * 1.05 });
            colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(sx, sh * 0.5, sz), new THREE.Vector3(sr * 2, sh, sr * 2)));
            footprints.push({ minX: sx - sr - 1, maxX: sx + sr + 1, minZ: sz - sr - 1, maxZ: sz + sr + 1 });
        });

        // חבילות חציר זהובות מסודרות בחצר החווה
        [[-13, 10, 0.2], [-9.5, 11.5, 0.8], [-11, 13.5, -0.3], [9, 11, 0.5], [12.5, 12, -0.4]].forEach(([hx, hz, rot]) => {
            hayBales.push({ x: bx + hx, y: 1.05, z: bz + hz, ry: rot, sx: 1, sy: 1, sz: 1 });
            footprints.push({ minX: bx + hx - 2, maxX: bx + hx + 2, minZ: bz + hz - 2, maxZ: bz + hz + 2 });
        });

    } else if (variant === 1) {
        // 2. משק החממות וגידולי השדה
        dirtPads.push({ x: bx, y: 0.09, z: bz + 8, rx: -Math.PI / 2, sx: 46, sy: 24, sz: 1 });
        [-14, 0, 14].forEach(ox => {
            const gh = new THREE.Mesh(a.greenhouseGeo, a.greenhouseMat);
            gh.position.set(bx + ox, 0.1, bz + 8);
            group.add(gh);
            colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx + ox, 1.75, bz + 8), new THREE.Vector3(7.0, 3.5, 20)));
            footprints.push({ minX: bx + ox - 4.2, maxX: bx + ox + 4.2, minZ: bz - 3, maxZ: bz + 19 });

            cropBoxes.push(
                { x: bx + ox - 1.5, y: 0.34, z: bz + 8, sx: 1.4, sy: 0.48, sz: 18 },
                { x: bx + ox + 1.5, y: 0.34, z: bz + 8, sx: 1.4, sy: 0.48, sz: 18 }
            );
        });
        addRuralHouse(group, colliders, footprints, bx - 9, bz - 15, 12.0, 4.2, 8.6, a.houseWallMats[0], a.houseRoofMats[1], false, a);

    } else if (variant === 2) {
        // 3. מגדל המים ההיסטורי וכיכר הכפר
        const wx = bx - 12, wz = bz - 11;
        dirtPads.push({ x: bx, y: 0.09, z: bz, rx: -Math.PI / 2, sx: 34, sy: 34, sz: 1 });

        [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1]].forEach(([ox, oz]) => {
            steels.push({ x: wx + ox, y: 5.5, z: wz + oz, sx: 0.42, sy: 11.0, sz: 0.42 });
        });
        silos.push({ x: wx, y: 13.4, z: wz, sx: 4.1, sy: 5.0, sz: 4.1 });
        siloCaps.push({ x: wx, y: 16.9, z: wz, sx: 4.35, sy: 2.0, sz: 4.35 });
        colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(wx, 8, wz), new THREE.Vector3(5.0, 16, 5.0)));
        footprints.push({ minX: wx - 3.5, maxX: wx + 3.5, minZ: wz - 3.5, maxZ: wz + 3.5 });

        // בית מושב + ספסלי עץ בכיכר
        addRuralHouse(group, colliders, footprints, bx + 11, bz + 10, 11.5, 4.1, 8.8, a.houseWallMats[1], a.houseRoofMats[0], true, a);
        [[-2, 6], [4, 6]].forEach(([sx, sz]) => {
            oakBoxes.push({ x: bx + sx, y: 0.45, z: bz + sz, sx: 2.2, sy: 0.5, sz: 0.7 });
        });

    } else if (variant === 3) {
        // 4. בתי מושב כפריים עם פרגולות עץ וערוגות ירק
        addRuralHouse(group, colliders, footprints, bx - 14, bz - 13, 10.6, 4.0, 8.4, a.houseWallMats[0], a.houseRoofMats[0], false, a);
        addRuralHouse(group, colliders, footprints, bx + 14, bz - 13, 10.6, 4.0, 8.4, a.houseWallMats[2], a.houseRoofMats[1], false, a);
        addRuralHouse(group, colliders, footprints, bx - 13, bz + 13, 11.0, 4.1, 8.6, a.houseWallMats[1], a.houseRoofMats[0], true, a);

        // ערוגות ירק תלת-ממדיות מסודרות בחצר הדרום-מזרחית
        [8, 12, 16, 20].forEach(oz => {
            cropBoxes.push({ x: bx + 13, y: 0.28, z: bz + oz, sx: 14, sy: 0.44, sz: 1.5 });
        });
        footprints.push({ minX: bx + 5, maxX: bx + 22, minZ: bz + 6, maxZ: bz + 22 });

    } else {
        // 5. שדות חיטה זהובה וחציר
        const wheatField = new THREE.Mesh(a.unitPlane, a.wheatMat);
        wheatField.scale.set(36, 44, 1);
        wheatField.rotation.x = -Math.PI / 2;
        wheatField.position.set(bx - 7, 0.09, bz);
        group.add(wheatField);
        footprints.push({ minX: bx - 26, maxX: bx + 12, minZ: bz - 23, maxZ: bz + 23 });

        // גלי חיטה תלת-ממדיים עדינים בשדה
        [-20, -14, -8, -2, 4].forEach(ox => {
            cropBoxes.push({ x: bx + ox, y: 0.26, z: bz, sx: 1.8, sy: 0.4, sz: 40 });
        });

        addRuralHouse(group, colliders, footprints, bx + 19, bz - 12, 9.8, 3.9, 8.0, a.houseWallMats[2], a.houseRoofMats[1], true, a);
        [[18, 8, 0.3], [21, 11, 1.1], [17, 14, -0.5]].forEach(([hx, hz, rot]) => {
            hayBales.push({ x: bx + hx, y: 1.05, z: bz + hz, ry: rot, sx: 1, sy: 1, sz: 1 });
        });
    }

    // פיזור טבעי של עצי אלון וברוש בכפר (ללא שורות ישרות וללא חפיפה)
    const trunks = [], oaks = [], cypresses = [];
    const treeSpots = [
        [-24, -22], [0, -23], [23, -22],
        [-24,  22], [1,  23], [23,  22],
        [-23,   1], [23,  1], [-2,   -2]
    ];

    treeSpots.forEach(([ox, oz], i) => {
        const jx = Math.sin(gx * 11.3 + i * 2.4) * 1.8;
        const jz = Math.cos(gz * 15.7 + i * 1.7) * 1.8;
        const tx = bx + ox + jx;
        const tz = bz + oz + jz;

        const pad = 2.6;
        for (let f = 0; f < footprints.length; f++) {
            const fp = footprints[f];
            if (tx > fp.minX - pad && tx < fp.maxX + pad && tz > fp.minZ - pad && tz < fp.maxZ + pad) return;
        }
        trunks.push({ x: tx, y: 1.3, z: tz, sx: 1, sy: 1, sz: 1 });
        if ((idx + i) % 3 === 0) {
            cypresses.push({ x: tx, y: 4.0, z: tz, sx: 1, sy: 1, sz: 1 });
        } else {
            oaks.push({ x: tx, y: 3.6, z: tz, sx: 1, sy: 1, sz: 1 });
        }
    });

    buildBatchedInstances(group, a.unitPlane, a.dirtPathMat, dirtPads);
    buildBatchedInstances(group, a.unitBox, a.oakWoodMat, oakBoxes);
    buildBatchedInstances(group, a.unitBox, a.trimStoneMat, stoneTrims);
    buildBatchedInstances(group, a.unitBox, a.steelMat, steels);
    buildBatchedInstances(group, a.cylGeo, a.siloMetalMat, silos);
    buildBatchedInstances(group, a.coneGeo, a.houseRoofMats[2], siloCaps);
    buildBatchedInstances(group, a.hayBaleGeo, a.hayMat, hayBales);
    buildBatchedInstances(group, a.unitBox, a.cropRowMat, cropBoxes);

    buildBatchedInstances(group, a.trunkGeo, a.trunkMat, trunks);
    buildBatchedInstances(group, a.oakCrownGeo, a.oakMat, oaks);
    buildBatchedInstances(group, a.cypressCrownGeo, a.cypressMat, cypresses);
}
