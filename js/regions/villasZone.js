import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createMidVillaGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#4a853c';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 36 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(58, 112, 46, 0.42)' : 'rgba(98, 158, 80, 0.35)');
        grad.addColorStop(1, 'rgba(74, 133, 60, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(48, 96, 38, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(110, 170, 90, 0.45)';
        else ctx.fillStyle = 'rgba(82, 142, 66, 0.5)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טקסטורת קיר וילה מופשטת ונקייה (בדיוק באותה שפה גיאומטרית של industryZone ו-ancientZone)
function createVillaWallTex(baseHex, trimHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // פס בסיס אבן עדין
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 112, size, 16);

    // פתחי תאורה מופשטים ונקיים בקצב אחיד (ללא ציור ריאליסטי מצועצע)
    ctx.fillStyle = '#334155';
    for (let col = 0; col < 2; col++) {
        ctx.fillRect(22 + col * 58, 42, 26, 32);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);
    return tex;
}

function createTerracottaTileTex(baseHex, darkHex, lightHex) {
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
        ctx.fillStyle = lightHex;
        ctx.fillRect(0, y, size, 1.5);

        const offset = ((y / rowH) % 2) * (colW * 0.5);
        for (let x = -colW; x < size + colW; x += colW) {
            ctx.fillStyle = darkHex;
            ctx.fillRect(x + offset, y, 1.5, rowH);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.5);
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

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.18, 0.3, 2.5, 6));
    const pineTierGeo = markShared(new THREE.ConeGeometry(1.0, 1.0, 6));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.75));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 7));

    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 6));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));

    const grassMat = markShared(new THREE.MeshStandardMaterial({ map: createMidVillaGrassTexture(), roughness: 0.92 }));
    const trimStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.8 }));
    const patioStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.88 }));
    const flatRoofMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.85 }));
    const woodPergolaMat = markShared(new THREE.MeshStandardMaterial({ color: 0x8d6346, roughness: 0.85 }));
    const poolWaterMat = markShared(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 }));
    const poolBorderMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.75 }));
    const poleMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }));
    const sharedBulbMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const wallMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#faf6ef', '#e2d9c8'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#f2e6d4', '#d8c5aa'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#ebe0ce', '#cfc0a6'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#f5f2eb', '#dcd6c8'), roughness: 0.82 }))
    ];

    const roofMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#b84a27', '#7c2d12', '#d96b43'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#a65428', '#6b3214', '#c97140'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#9e3a24', '#632012', '#bf533b'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#475569', '#1e293b', '#64748b'), roughness: 0.78 }))
    ];

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const pineMat = markShared(new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.78, flatShading: true }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.78, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x256d29, roughness: 0.78, flatShading: true }));

    cachedVillaAssets = {
        unitBox, unitPlane, gableRoofGeo, trunkGeo, pineTierGeo, oakCrownGeo, cypressCrownGeo,
        poleGeo, bulbGeo, grassMat, trimStoneMat, patioStoneMat, flatRoofMat, woodPergolaMat,
        poolWaterMat, poolBorderMat, poleMat, sharedBulbMat,
        wallMats, roofMats, trunkMat, pineMat, oakMat, cypressMat
    };
    return cachedVillaAssets;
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

function addVillaStreetLamps(group, lamps, bx, bz, a) {
    const lampDefs = [
        { x: bx - 31.5, z: bz - 14, dx: -1, dz: 0 },
        { x: bx + 31.5, z: bz + 14, dx:  1, dz: 0 },
        { x: bx + 14, z: bz - 31.5, dx:  0, dz: -1 },
        { x: bx - 14, z: bz + 31.5, dx:  0, dz:  1 }
    ];

    const poles = [], arms = [], bulbs = [];
    const armLen = 1.6;
    for (let i = 0; i < lampDefs.length; i++) {
        const l = lampDefs[i];
        poles.push({ x: l.x, y: 3.18, z: l.z, sx: 1, sy: 1, sz: 1 });
        arms.push({
            x: l.x + l.dx * (armLen * 0.5), y: 6.18, z: l.z + l.dz * (armLen * 0.5),
            sx: l.dx !== 0 ? armLen : 0.12, sy: 0.12, sz: l.dz !== 0 ? armLen : 0.12
        });
        bulbs.push({ x: l.x + l.dx * (armLen - 0.15), y: 6.08, z: l.z + l.dz * (armLen - 0.15), sx: 1, sy: 1, sz: 1 });
    }
    buildBatchedInstances(group, a.poleGeo, a.poleMat, poles);
    buildBatchedInstances(group, a.unitBox, a.poleMat, arms);
    buildBatchedInstances(group, a.bulbGeo, a.sharedBulbMat, bulbs);
    if (lamps && !lamps.includes(a.sharedBulbMat)) lamps.push(a.sharedBulbMat);
}
