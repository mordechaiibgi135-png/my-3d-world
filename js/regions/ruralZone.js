import * as THREE from 'three';

let cachedRuralAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// כר דשא ירוק-זית פסטורלי, רך ורגוע
function createRuralMeadowTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#587b3b';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89 + 17) % size;
        const py = (i * 149 + 31) % size;
        const rad = 36 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(72, 102, 46, 0.42)' : 'rgba(104, 140, 68, 0.35)');
        grad.addColorStop(1, 'rgba(88, 123, 59, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(66, 94, 42, 0.5)';
        else if (t === 1) ctx.fillStyle = 'rgba(116, 152, 78, 0.42)';
        else ctx.fillStyle = 'rgba(94, 130, 60, 0.45)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

// טיח כפרי בהיר ועדין (באותה שפה שקטה ונקייה של ancientZone)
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

    for (let i = 0; i < 350; i++) {
        const x = (i * 73) % size;
        const y = (i * 139) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(150, 130, 105, 0.07)' : 'rgba(255, 255, 255, 0.16)';
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createBarnWoodTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(82, 50, 28, 0.35)';
    for (let x = 0; x < size; x += 12) {
        ctx.fillRect(x, 0, 2, size);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}

function createHayBaleTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cfa04c';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 500; i++) {
        const x = (i * 43) % size;
        const y = (i * 79) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(234, 198, 118, 0.45)' : 'rgba(166, 120, 46, 0.35)';
        ctx.fillRect(x, y, 6, 1.5);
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
    const gableRoofGeo = markShared(createGableRoofGeo());

    const greenhouseGeo = markShared(new THREE.CylinderGeometry(3.2, 3.2, 18, 12, 1, false, 0, Math.PI));
    greenhouseGeo.rotateZ(Math.PI / 2);
    greenhouseGeo.rotateY(Math.PI / 2);

    const hayBaleGeo = markShared(new THREE.CylinderGeometry(0.95, 0.95, 1.45, 12));
    hayBaleGeo.rotateZ(Math.PI / 2);

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.36, 2.6, 6));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.9, 0));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 8));

    const meadowMat = markShared(new THREE.MeshStandardMaterial({ map: createRuralMeadowTex(), roughness: 0.94 }));
    const patioStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdfd5c5, roughness: 0.88 }));
    const trimStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf6efe4, roughness: 0.8 }));
    const barnWoodMat = markShared(new THREE.MeshStandardMaterial({ map: createBarnWoodTex(), roughness: 0.86 }));
    const hayMat = markShared(new THREE.MeshStandardMaterial({ map: createHayBaleTex(), roughness: 0.9 }));
    const greenhouseMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.52, roughness: 0.3, side: THREE.DoubleSide }));
    const cropRowMat = markShared(new THREE.MeshStandardMaterial({ color: 0x467336, roughness: 0.88 }));

    const houseWallMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createRuralPlasterTex('#f7f2e8', 'rgba(212, 198, 174, 0.22)', 'rgba(255, 255, 255, 0.25)'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createRuralPlasterTex('#f1e6d6', 'rgba(202, 184, 156, 0.22)', 'rgba(255, 250, 240, 0.25)'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createRuralPlasterTex('#eae0cf', 'rgba(196, 178, 150, 0.22)', 'rgba(255, 248, 238, 0.25)'), roughness: 0.82 }))
    ];
    const houseRoofMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#b34b2e', '#752713', '#cf6648'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#9c4128', '#632110', '#ba593d'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#57534e', '#292524', '#78716c'), roughness: 0.78 }))
    ];

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3d6e29, roughness: 0.78, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x265425, roughness: 0.78, flatShading: true }));

    cachedRuralAssets = {
        unitBox, unitPlane, gableRoofGeo, greenhouseGeo, hayBaleGeo,
        trunkGeo, oakCrownGeo, cypressCrownGeo, meadowMat, patioStoneMat, trimStoneMat,
        barnWoodMat, hayMat, greenhouseMat, cropRowMat,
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

function addCleanRuralBuilding(group, colliders, footprints, x, z, w, h, d, wallMat, roofMat, rotate90, a) {
    // במת אבן כפרית נקייה שמעגנת את הבית לקרקע
    const base = new THREE.Mesh(a.unitBox, a.patioStoneMat);
    base.scale.set(w + 1.6, 0.22, d + 2.0);
    base.position.set(x, 0.11, z);
    group.add(base);

    const wall = new THREE.Mesh(a.unitBox, wallMat);
    wall.scale.set(w, h, d);
    wall.position.set(x, 0.22 + h * 0.5, z);
    group.add(wall);
    colliders.push(new THREE.Box3().setFromObject(wall));
    footprints.push({ minX: x - w * 0.5 - 2.0, maxX: x + w * 0.5 + 2.0, minZ: z - d * 0.5 - 2.0, maxZ: z + d * 0.5 + 2.0 });

    const cornice = new THREE.Mesh(a.unitBox, a.trimStoneMat);
    cornice.scale.set(w + 0.45, 0.24, d + 0.45);
    cornice.position.set(x, 0.22 + h + 0.12, z);
    group.add(cornice);

    const roof = new THREE.Mesh(a.gableRoofGeo, roofMat);
    const roofH = Math.min(w, d) * 0.34;
    if (rotate90) {
        roof.scale.set(d + 0.6, roofH, w + 0.6);
        roof.rotation.y = Math.PI / 2;
    } else {
        roof.scale.set(w + 0.6, roofH, d + 0.6);
    }
    roof.position.set(x, 0.22 + h + 0.24, z);
    group.add(roof);
}

export function buildRuralSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getRuralAssets();
    const variant = Math.abs(gx * 3 + gz * 5 + idx) % 3;
    const footprints = [];

    const meadow = new THREE.Mesh(a.unitPlane, a.meadowMat);
    meadow.scale.set(75, 75, 1);
    meadow.rotation.x = -Math.PI / 2;
    meadow.position.set(bx, 0.06, bz);
    group.add(meadow);

    const hayBales = [];
    const cropRows = [];

    if (variant === 0) {
        // 1. משק כפרי שקט: בית מגורים בהיר + אסם עץ כפרי נמוך + 3 חבילות חציר בשדה
        addCleanRuralBuilding(group, colliders, footprints, bx - 13, bz - 11, 10.4, 3.9, 8.2, a.houseWallMats[0], a.houseRoofMats[0], false, a);
        addCleanRuralBuilding(group, colliders, footprints, bx + 11, bz - 10, 13.0, 4.6, 9.2, a.barnWoodMat, a.houseRoofMats[2], true, a);

        [[9, 12, 0.3], [13.5, 13.5, 1.1], [11.5, 16, -0.4]].forEach(([hx, hz, rot]) => {
            hayBales.push({ x: bx + hx, y: 0.95, z: bz + hz, ry: rot, sx: 1, sy: 1, sz: 1 });
            footprints.push({ minX: bx + hx - 2.2, maxX: bx + hx + 2.2, minZ: bz + hz - 2.2, maxZ: bz + hz + 2.2 });
        });

    } else if (variant === 1) {
        // 2. חווה פסטורלית עם זוג חממות נקיות ובית כפר
        addCleanRuralBuilding(group, colliders, footprints, bx - 12, bz - 13, 10.6, 4.0, 8.4, a.houseWallMats[1], a.houseRoofMats[1], false, a);

        [3, 14].forEach(ox => {
            const gh = new THREE.Mesh(a.greenhouseGeo, a.greenhouseMat);
            gh.position.set(bx + ox, 0.08, bz + 10);
            group.add(gh);
            colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx + ox, 1.6, bz + 10), new THREE.Vector3(6.4, 3.2, 18)));
            footprints.push({ minX: bx + ox - 4.0, maxX: bx + ox + 4.0, minZ: bz, maxZ: bz + 20 });

            cropRows.push(
                { x: bx + ox - 1.3, y: 0.28, z: bz + 10, sx: 1.2, sy: 0.4, sz: 16 },
                { x: bx + ox + 1.3, y: 0.28, z: bz + 10, sx: 1.2, sy: 0.4, sz: 16 }
            );
        });

    } else {
        // 3. כפר מרווח ושקט: 3 בתי כפר פזורים במרחב ירוק פתוח
        addCleanRuralBuilding(group, colliders, footprints, bx - 15, bz - 13, 10.2, 3.8, 8.0, a.houseWallMats[0], a.houseRoofMats[0], false, a);
        addCleanRuralBuilding(group, colliders, footprints, bx + 15, bz - 10, 10.0, 3.8, 8.0, a.houseWallMats[2], a.houseRoofMats[1], true, a);
        addCleanRuralBuilding(group, colliders, footprints, bx - 4,  bz + 14, 10.8, 4.0, 8.4, a.houseWallMats[1], a.houseRoofMats[0], false, a);
    }

    // פיזור טבעי ורגוע של עצי אלון וברוש במרחב הפתוח
    const trunks = [], oaks = [], cypresses = [];
    const treeSpots = [
        [-23, -21], [2, -22], [23, -21],
        [-23,  21], [18, 21], [-22,  3],
, [-1,  -1]
    ];

    treeSpots.forEach(([ox, oz], i) => {
        const jx = Math.sin(gx * 11.3 + i * 2.4) * 2.0;
        const jz = Math.cos(gz * 15.7 + i * 1.7) * 2.0;
        const tx = bx + ox + jx;
        const tz = bz + oz + jz;

        const pad = 2.8;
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

    buildBatchedInstances(group, a.hayBaleGeo, a.hayMat, hayBales);
    buildBatchedInstances(group, a.unitBox, a.cropRowMat, cropRows);
    buildBatchedInstances(group, a.trunkGeo, a.trunkMat, trunks);
    buildBatchedInstances(group, a.oakCrownGeo, a.oakMat, oaks);
    buildBatchedInstances(group, a.cypressCrownGeo, a.cypressMat, cypresses);
}
