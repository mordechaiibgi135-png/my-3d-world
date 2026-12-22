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
