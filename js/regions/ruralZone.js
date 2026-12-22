import * as THREE from 'three';

let cachedRuralAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createRuralMeadowTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#3f6b24';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(48, 84, 26, 0.55)' : 'rgba(84, 128, 44, 0.42)');
        grad.addColorStop(1, 'rgba(63, 107, 36, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(42, 74, 22, 0.72)';
        else if (t === 1) ctx.fillStyle = 'rgba(104, 148, 54, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(76, 120, 38, 0.65)';
        else ctx.fillStyle = 'rgba(52, 92, 28, 0.62)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

// טקסטורת שדה חרוש עם שורות בולטות (כמו הפסים שעשינו בפרדסים)
function createStripedFieldTex(soilHex, cropHex, darkFurrowHex) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = soilHex;
    ctx.fillRect(0, 0, size, size);

    const stripeW = 32;
    for (let x = 0; x < size; x += stripeW) {
        // פס אדמה חרושה כהה
        ctx.fillStyle = darkFurrowHex;
        ctx.fillRect(x, 0, 12, size);

        // פס יבול / חיטה בולט
        ctx.fillStyle = cropHex;
        ctx.fillRect(x + 12, 0, 20, size);

        // טקסטורת גבעולים בתוך פס היבול
        for (let y = 0; y < size; y += 6) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
            ctx.fillRect(x + 14 + ((y * 7) % 14), y, 3, 3);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createBarnWoodTex(baseHex, plankHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 10) {
        ctx.fillStyle = plankHex;
        ctx.fillRect(x, 0, 2, size);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(x + 2, 0, 2, size);
    }

    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, size, 6);
    ctx.fillRect(0, size - 6, size, 6);
    ctx.fillRect(0, 0, 5, size);
    ctx.fillRect(size - 5, 0, 5, size);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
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

    ctx.fillStyle = '#d99b26';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 650; i++) {
        const x = (i * 43) % size;
        const y = (i * 79) % size;
        ctx.fillStyle = i % 3 === 0 ? '#facc15' : (i % 3 === 1 ? '#a16207' : '#eab308');
        ctx.fillRect(x, y, 7, 1.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createStuccoTex(baseHex, patchHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 600; i++) {
        const x = (i * 73) % size;
        const y = (i * 139) % size;
        ctx.fillStyle = i % 2 === 0 ? patchHex : 'rgba(255,255,255,0.28)';
        ctx.fillRect(x, y, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createDenseRoofTilesTex(baseHex, darkHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 8) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + 6, size, 2);
        const off = ((y / 8) % 2) * 4;
        for (let x = -8; x < size + 8; x += 8) ctx.fillRect(x + off, y, 1.5, 8);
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

function getRuralAssets() {
    if (cachedRuralAssets) return cachedRuralAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));
    const gableRoofGeo = markShared(createGableRoofGeo());

    const greenhouseGeo = markShared(new THREE.CylinderGeometry(3.8, 3.8, 22, 12, 1, false, 0, Math.PI));
    greenhouseGeo.rotateZ(Math.PI / 2);

    const hayBaleGeo = markShared(new THREE.CylinderGeometry(1.1, 1.1, 1.65, 10));
    hayBaleGeo.rotateZ(Math.PI / 2);

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.2, 0.34, 2.6, 5));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.85));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 7));

    const meadowMat = markShared(new THREE.MeshLambertMaterial({ map: createRuralMeadowTex() }));
    const greenStripedFieldMat = markShared(new THREE.MeshLambertMaterial({ map: createStripedFieldTex('#5c3a1e', '#3f6e18', '#3d2512') }));
    const wheatStripedFieldMat = markShared(new THREE.MeshLambertMaterial({ map: createStripedFieldTex('#6b4423', '#d99b26', '#4a2e16') }));
    const soilStripedFieldMat = markShared(new THREE.MeshLambertMaterial({ map: createStripedFieldTex('#5c3a1e', '#754b28', '#36200e') }));

    const barnRedMat = markShared(new THREE.MeshLambertMaterial({ map: createBarnWoodTex('#991b1b', '#6b1111') }));
    const barnDoorMat = markShared(new THREE.MeshLambertMaterial({ color: 0x451a03 }));
    const barnRoofMat = markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#334155', '#141c26') }));
    const siloMetalMat = markShared(new THREE.MeshLambertMaterial({ map: createSiloMetalTex() }));
    const steelLegMat = markShared(new THREE.MeshLambertMaterial({ color: 0x475569 }));
    const waterTankMat = markShared(new THREE.MeshLambertMaterial({ map: createSiloMetalTex() }));
    const redStripeMat = markShared(new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
    const hayMat = markShared(new THREE.MeshLambertMaterial({ map: createHayBaleTex() }));
    const greenhouseMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.62, side: THREE.DoubleSide }));
    const cropRowMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32 }));

    const houseWallMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createStuccoTex('#faf8f5', 'rgba(210,202,188,0.28)') })),
        markShared(new THREE.MeshLambertMaterial({ map: createStuccoTex('#f3e9d6', 'rgba(200,184,154,0.32)') })),
        markShared(new THREE.MeshLambertMaterial({ map: createStuccoTex('#ece4d4', 'rgba(192,178,150,0.32)') }))
    ];
    const houseRoofMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#b91c1c', '#6b0f0f') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#9a3412', '#4a1605') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#334155', '#141c26') }))
    ];

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const oakMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1b5e20, flatShading: true }));

    cachedRuralAssets = {
        unitBox, unitPlane, cylGeo, gableRoofGeo, greenhouseGeo, hayBaleGeo, trunkGeo, oakCrownGeo, cypressCrownGeo,
        meadowMat, greenStripedFieldMat, wheatStripedFieldMat, soilStripedFieldMat, barnRedMat, barnDoorMat, barnRoofMat,
        siloMetalMat, steelLegMat, waterTankMat, redStripeMat, hayMat, greenhouseMat, cropRowMat,
        houseWallMats, houseRoofMats, trunkMat, oakMat, cypressMat
    };
    return cachedRuralAssets;
}

function addBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addSafeRuralTree(group, x, z, isCypress, footprints, a) {
    const pad = 2.6;
    for (let i = 0; i < footprints.length; i++) {
        const fp = footprints[i];
        if (x > fp.minX - pad && x < fp.maxX + pad && z > fp.minZ - pad && z < fp.maxZ + pad) return;
    }
    const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
    trunk.position.set(x, 1.3, z);
    const crown = new THREE.Mesh(isCypress ? a.cypressCrownGeo : a.oakCrownGeo, isCypress ? a.cypressMat : a.oakMat);
    crown.position.set(x, isCypress ? 4.0 : 3.6, z);
    group.add(trunk, crown);
}

function addRuralBuilding(group, colliders, footprints, x, z, w, h, d, wallMat, roofMat, rotate90, isBarn, a) {
    addBox(group, colliders, a.unitBox, x, h * 0.5, z, w, h, d, wallMat, true);
    footprints.push({ minX: x - w * 0.5, maxX: x + w * 0.5, minZ: z - d * 0.5, maxZ: z + d * 0.5 });

    if (isBarn) {
        addBox(group, [], a.unitBox, x, 1.8, z + d * 0.5 + 0.08, 3.6, 3.6, 0.16, a.barnDoorMat, false);
    } else {
        addBox(group, [], a.unitBox, x + w * 0.25, h + 1.2, z - d * 0.2, 0.7, 1.8, 0.7, a.barnRedMat, false);
    }

    const roof = new THREE.Mesh(a.gableRoofGeo, roofMat);
    const roofH = Math.min(w, d) * 0.36;
    if (rotate90) {
        roof.scale.set(d + 0.7, roofH, w + 0.7);
        roof.rotation.y = Math.PI / 2;
    } else {
        roof.scale.set(w + 0.7, roofH, d + 0.7);
    }
    roof.position.set(x, h, z);
    group.add(roof);
}

function addGrainSilo(group, colliders, footprints, x, z, h, r, a) {
    const body = new THREE.Mesh(a.cylGeo, a.siloMetalMat);
    body.scale.set(r, h, r);
    body.position.set(x, h * 0.5, z);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 1.04, 2.6, 12), a.barnRoofMat);
    cap.position.set(x, h + 1.3, z);
    group.add(body, cap);
    colliders.push(new THREE.Box3().setFromObject(body));
    footprints.push({ minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r });
}

function addWaterTower(group, colliders, footprints, x, z, a) {
    [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(([ox, oz]) => {
        addBox(group, colliders, a.unitBox, x + ox, 5.5, z + oz, 0.45, 11.0, 0.45, a.steelLegMat, false);
    });
    const tank = new THREE.Mesh(a.cylGeo, a.waterTankMat);
    tank.scale.set(4.2, 5.2, 4.2);
    tank.position.set(x, 13.4, z);
    const stripe = new THREE.Mesh(a.cylGeo, a.redStripeMat);
    stripe.scale.set(4.26, 0.7, 4.26);
    stripe.position.set(x, 14.4, z);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.0, 12), a.barnRoofMat);
    roof.position.set(x, 17.0, z);
    group.add(tank, stripe, roof);

    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, 8, z), new THREE.Vector3(5.2, 16, 5.2)));
    footprints.push({ minX: x - 3.2, maxX: x + 3.2, minZ: z - 3.2, maxZ: z + 3.2 });
}

export function buildRuralSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getRuralAssets();
    const slotType = (Math.abs(gx * 3 + gz * 5) + idx) % 5;
    const footprints = [];

    const meadow = new THREE.Mesh(a.unitPlane, a.meadowMat);
    meadow.scale.set(75, 75, 1);
    meadow.rotation.x = -Math.PI / 2;
    meadow.position.set(bx, 0.04, bz);
    group.add(meadow);

    if (slotType === 0) {
        addRuralBuilding(group, colliders, footprints, bx - 10, bz - 11, 16, 5.6, 11, a.barnRedMat, a.barnRoofMat, false, true, a);
        addGrainSilo(group, colliders, footprints, bx + 3, bz - 12, 13.5, 2.8, a);
        addGrainSilo(group, colliders, footprints, bx + 9.5, bz - 12, 11.5, 2.4, a);

        [[-14, 12], [-10, 14], [-6, 11], [10, 13], [14, 11]].forEach(([hx, hz], i) => {
            const bale = new THREE.Mesh(a.hayBaleGeo, a.hayMat);
            bale.position.set(bx + hx, 1.1, bz + hz);
            bale.rotation.y = i * 0.6;
            group.add(bale);
        });
        [[-22, 4], [21, 5], [18, -18]].forEach(([tx, tz], i) => addSafeRuralTree(group, bx + tx, bz + tz, i % 2 === 1, footprints, a));

    } else if (slotType === 1) {
        // שדות חרושים בשורות בולטות + בית איכר
        const soilField = new THREE.Mesh(a.unitPlane, a.soilStripedFieldMat);
        soilField.scale.set(26, 48, 1); soilField.rotation.x = -Math.PI / 2; soilField.position.set(bx - 13, 0.08, bz);
        const wheatField = new THREE.Mesh(a.unitPlane, a.wheatStripedFieldMat);
        wheatField.scale.set(22, 24, 1); wheatField.rotation.x = -Math.PI / 2; wheatField.position.set(bx + 14, 0.08, bz + 12);
        group.add(soilField, wheatField);
        footprints.push({ minX: bx - 27, maxX: bx + 1, minZ: bz - 25, maxZ: bz + 25 });
        footprints.push({ minX: bx + 2, maxX: bx + 26, minZ: bz - 1, maxZ: bz + 25 });

        addRuralBuilding(group, colliders, footprints, bx + 14, bz - 14, 11.5, 4.2, 9.0, a.houseWallMats[idx % 3], a.houseRoofMats[idx % 3], false, false, a);
        [[4, -21], [23, -5]].forEach(([tx, tz], i) => addSafeRuralTree(group, bx + tx, bz + tz, i === 1, footprints, a));

    } else if (slotType === 2) {
        // השדה החרוש נפרס מתחת, והחממות מכסות בדיוק את שורות הגידולים בלי להצטלב
        const coveredField = new THREE.Mesh(a.unitPlane, a.greenStripedFieldMat);
        coveredField.scale.set(42, 26, 1);
        coveredField.rotation.x = -Math.PI / 2;
        coveredField.position.set(bx, 0.08, bz + 8);
        group.add(coveredField);
        footprints.push({ minX: bx - 22, maxX: bx + 22, minZ: bz - 6, maxZ: bz + 22 });

        [-14, 0, 14].forEach(ox => {
            const gh = new THREE.Mesh(a.greenhouseGeo, a.greenhouseMat);
            gh.position.set(bx + ox, 0.09, bz + 8);
            const crop1 = new THREE.Mesh(a.unitBox, a.cropRowMat);
            crop1.scale.set(1.5, 0.55, 20); crop1.position.set(bx + ox - 1.5, 0.35, bz + 8);
const crop2 = crop1.clone(); crop2.position.set(bx + ox + 1.5, 0.35, bz + 8);
group.add(gh, crop1, crop2);
colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx + ox, 1.9, bz + 8), new THREE.Vector3(7.6, 3.8, 22)));
});
addRuralBuilding(group, colliders, footprints, bx - 10, bz - 16, 13, 4.4, 8.5, a.houseWallMats[1], a.barnRoofMat, false, false, a);
[[14, -16], [22, -14]].forEach(([tx, tz], i) => addSafeRuralTree(group, bx + tx, bz + tz, i === 0, footprints, a));
} else if (slotType === 3) {
addWaterTower(group, colliders, footprints, bx - 14, bz - 13, a);
const greenField = new THREE.Mesh(a.unitPlane, a.greenStripedFieldMat);
greenField.scale.set(28, 46, 1); greenField.rotation.x = -Math.PI / 2; greenField.position.set(bx + 12, 0.08, bz);
group.add(greenField);
footprints.push({ minX: bx - 3, maxX: bx + 27, minZ: bz - 24, maxZ: bz + 24 });
[[-16, 10], [-12, 13], [-18, 15]].forEach(([hx, hz], i) => {
const bale = new THREE.Mesh(a.hayBaleGeo, a.hayMat);
bale.position.set(bx + hx, 1.1, bz + hz);
bale.rotation.y = i * 0.8;
group.add(bale);
});
[[-7, -21], [-22, 2]].forEach(([tx, tz], i) => addSafeRuralTree(group, bx + tx, bz + tz, i === 1, footprints, a));
} else {
[
[-16, -15, 10.2, 4.0, 8.2, false],
[14,  -16, 10.6, 4.2, 8.5, true],
[-15,  15, 9.8,  3.9, 8.0, true],
[15,   14, 10.5, 4.1, 8.4, false]
].forEach(([ox, oz, w, h, d, rot90], i) => {
addRuralBuilding(group, colliders, footprints, bx + ox, bz + oz, w, h, d, a.houseWallMats[(idx + i) % 3], a.houseRoofMats[(idx + i) % 3], rot90, false, a);
});
[[0, -16], [0, 16], [-16, 0], [16, 0]].forEach(([tx, tz], i) => addSafeRuralTree(group, bx + tx, bz + tz, i % 2 === 0, footprints, a));
}
}