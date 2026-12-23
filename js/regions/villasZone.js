import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// דשא ירוק עשיר וחי (ללא חיוורון)
function createMidVillaGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#356e2b';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 36 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(38, 84, 30, 0.5)' : 'rgba(73, 140, 61, 0.42)');
        grad.addColorStop(1, 'rgba(53, 110, 43, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1500; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(30, 68, 24, 0.65)';
        else if (t === 1) ctx.fillStyle = 'rgba(84, 152, 70, 0.5)';
        else ctx.fillStyle = 'rgba(58, 118, 48, 0.55)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טקסטורת קיר אבן וטיח חם ועשיר — ללא חלונות כלל!
function createVillaWallTex(baseHex, darkHex, lightHex, trimHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 14; i++) {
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

    for (let i = 0; i < 550; i++) {
        const x = (i * 131 + Math.sin(i * 0.9) * 29 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.3) * 29 + size) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(110, 88, 62, 0.09)' : 'rgba(255, 250, 240, 0.16)';
        ctx.fillRect(x, y, 2, 2);
    }

    // פס צוקל אבן תחתון עשיר
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 110, size, 18);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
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
    const trimStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf7efe2, roughness: 0.8 }));
    const patioStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.88 }));
    const flatRoofMat = markShared(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 }));
    const woodPergolaMat = markShared(new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.85 }));
    const poolWaterMat = markShared(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25 }));
    const poolBorderMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf5ebe0, roughness: 0.75 }));
    const poleMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
    const sharedBulbMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    // פלטת צבעי קירות חמה, עמוקה ועשירה (אבן ירושלמית, חול-דבש, אוכרה רכה ואבן טבעית)
    const wallMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#e8d5b7', 'rgba(184, 156, 118, 0.28)', 'rgba(250, 240, 224, 0.28)', '#cbb28e'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#dfc5a2', 'rgba(176, 144, 102, 0.28)', 'rgba(245, 230, 208, 0.28)', '#bfa078'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#d6b892', 'rgba(166, 132, 92, 0.28)', 'rgba(238, 220, 194, 0.28)', '#b59268'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#ede0cc', 'rgba(192, 172, 144, 0.25)', 'rgba(255, 248, 238, 0.28)', '#d2bfa2'), roughness: 0.82 }))
    ];

    // גגות רעפים חמים ורוויים
    const roofMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#b53d1c', '#731e09', '#d95834'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#9c3214', '#5e1806', '#c24927'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#8c2b12', '#521405', '#b03e21'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#334155', '#1e293b', '#475569'), roughness: 0.78 }))
    ];

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const pineMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1b5e20, roughness: 0.78, flatShading: true }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.78, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.78, flatShading: true }));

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
