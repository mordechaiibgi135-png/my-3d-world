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
}function createBarnWoodTex(baseHex, plankHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 10) {
        ctx.fillStyle = plankHex;
        ctx.fillRect(x, 0, 2, size);
    }

    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, size, 6);
    ctx.fillRect(0, size - 6, size, 6);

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

    // מנהרת חממה מיושרת בדיוק לאורך ציר Z (במקביל לתלמים ולגידולים)
    const greenhouseGeo = markShared(new THREE.CylinderGeometry(3.8, 3.8, 22, 12, 1, false, 0, Math.PI));
    greenhouseGeo.rotateZ(Math.PI / 2);
    greenhouseGeo.rotateY(Math.PI / 2);

    const hayBaleGeo = markShared(new THREE.CylinderGeometry(1.1, 1.1, 1.65, 10));
    hayBaleGeo.rotateZ(Math.PI / 2);

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.2, 0.34, 2.6, 5));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.85));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 7));

    const meadowMat = markShared(new THREE.MeshLambertMaterial({ map: createRuralMeadowTex() }));
    const greenFieldMat = markShared(new THREE.MeshLambertMaterial({ map: createFarmBedFieldTex('#3b2310', '#5c3a1e', '#2f6314', '#4d8c24') }));
    const wheatFieldMat = markShared(new THREE.MeshLambertMaterial({ map: createFarmBedFieldTex('#4a2e16', '#6b4423', '#ca8a04', '#eab308') }));
    const plowedSoilMat = markShared(new THREE.MeshLambertMaterial({ map: createFarmBedFieldTex('#36200e', '#5c3a1e', '#754b28', '#8c5b32') }));

    const barnRedMat = markShared(new THREE.MeshLambertMaterial({ map: createBarnWoodTex('#991b1b', '#6b1111') }));
    const barnRoofMat = markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#334155', '#141c26') }));
    const siloMetalMat = markShared(new THREE.MeshLambertMaterial({ map: createSiloMetalTex() }));
    const steelLegMat = markShared(new THREE.MeshLambertMaterial({ color: 0x475569 }));
    const waterTankMat = markShared(new THREE.MeshLambertMaterial({ map: createSiloMetalTex() }));
    const redStripeMat = markShared(new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
    const hayMat = markShared(new THREE.MeshLambertMaterial({ map: createHayBaleTex() }));
    const greenhouseMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.58, side: THREE.DoubleSide }));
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
        meadowMat, greenFieldMat, wheatFieldMat, plowedSoilMat, barnRedMat, barnRoofMat,
        siloMetalMat, steelLegMat, waterTankMat, redStripeMat, hayMat, greenhouseMat, cropRowMat,
        houseWallMats, houseRoofMats, trunkMat, oakMat, cypressMat
    };
    return cachedRuralAssets;
}
