import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// דשא ירוק-רענן וטבעי
function createMidVillaGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#487a38';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 36 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(56, 102, 43, 0.45)' : 'rgba(92, 148, 72, 0.38)');
        grad.addColorStop(1, 'rgba(72, 122, 56, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(48, 88, 36, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(104, 162, 82, 0.45)';
        else ctx.fillStyle = 'rgba(78, 132, 60, 0.5)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טיח בהיר, חם ונקי (בדיוק באותו סגנון פשוט ויפה של בתי הכפר)
function createSimplePlasterTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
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
function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const gableRoofGeo = markShared(createGableRoofGeo());

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.18, 0.3, 2.5, 6));
    const pineTierGeo = markShared(new THREE.ConeGeometry(1.0, 1.0, 6));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.8, 0));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 8));

    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 6));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));

    const grassMat = markShared(new THREE.MeshStandardMaterial({ map: createMidVillaGrassTexture(), roughness: 0.92 }));
    const trimStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf6efe4, roughness: 0.8 }));
    const flatRoofMat = markShared(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 }));
    const poolWaterMat = markShared(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25 }));
    const poolBorderMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf5ebe0, roughness: 0.75 }));
    const poleMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
    const sharedBulbMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const wallMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createSimplePlasterTex('#f7f2e8', 'rgba(212, 198, 174, 0.22)', 'rgba(255, 255, 255, 0.25)'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createSimplePlasterTex('#f1e6d6', 'rgba(202, 184, 156, 0.22)', 'rgba(255, 250, 240, 0.25)'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createSimplePlasterTex('#eae0cf', 'rgba(196, 178, 150, 0.22)', 'rgba(255, 248, 238, 0.25)'), roughness: 0.82 }))
    ];

    const roofMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#b34b2e', '#752713', '#cf6648'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#9c4128', '#632110', '#ba593d'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#57534e', '#292524', '#78716c'), roughness: 0.78 }))
    ];

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const pineMat = markShared(new THREE.MeshStandardMaterial({ color: 0x246127, roughness: 0.78, flatShading: true }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3d6e29, roughness: 0.78, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x265425, roughness: 0.78, flatShading: true }));

    cachedVillaAssets = {
        unitBox, unitPlane, gableRoofGeo, trunkGeo, pineTierGeo, oakCrownGeo, cypressCrownGeo,
        poleGeo, bulbGeo, grassMat, trimStoneMat, flatRoofMat, poolWaterMat, poolBorderMat,
        poleMat, sharedBulbMat, wallMats, roofMats, trunkMat, pineMat, oakMat, cypressMat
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

export function buildVillasSlot(group, colliders, lamps, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    const footprints = [];

    const grass = new THREE.Mesh(a.unitPlane, a.grassMat);
    grass.scale.set(75, 75, 1);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(bx, 0.06, bz);
    group.add(grass);

    addVillaStreetLamps(group, lamps, bx, bz, a);

    const trimCornices = [];
    const flatRoofs = [];
    const poolBorders = [];
    const poolWaters = [];
    const wallBuckets = a.wallMats.map(() => []);
    const roofBuckets = a.roofMats.map(() => []);

    // פריסות טבעיות, פשוטות ולא-סימטריות מדי (בדיוק בסגנון בתי הכפר הפשוטים והיפים)
    const variant = Math.abs(gx * 5 + gz * 3 + idx) % 3;
    let houses;

    if (variant === 0) {
        houses = [
            { ox: -16.5, oz: -14.5, w: 10.2, h: 3.8, d: 8.2, rot90: false, is2S: false, hasPool: true  },
            { ox:  14.0, oz: -16.5, w: 9.8,  h: 3.7, d: 8.0, rot90: true,  is2S: true,  hasPool: false },
            { ox: -14.0, oz:  16.0, w: 10.4, h: 3.9, d: 8.4, rot90: true,  is2S: false, hasPool: false },
            { ox:  16.0, oz:  13.5, w: 9.6,  h: 3.7, d: 7.8, rot90: false, is2S: false, hasPool: true  }
        ];
    } else if (variant === 1) {
        houses = [
            { ox: -18.0, oz: -15.5, w: 9.4,  h: 3.7, d: 7.6, rot90: false, is2S: false, hasPool: false },
            { ox:   1.5, oz: -17.5, w: 9.2,  h: 3.6, d: 7.5, rot90: true,  is2S: false, hasPool: false },
            { ox:  18.5, oz: -13.0, w: 9.6,  h: 3.7, d: 7.8, rot90: false, is2S: true,  hasPool: false },
            { ox: -15.0, oz:  14.5, w: 10.2, h: 3.8, d: 8.2, rot90: true,  is2S: false, hasPool: true  },
            { ox:  14.5, oz:  16.5, w: 10.0, h: 3.8, d: 8.0, rot90: false, is2S: false, hasPool: false }
        ];
    } else {
        houses = [
            { ox: -15.5, oz: -16.0, w: 10.6, h: 3.9, d: 8.4, rot90: true,  is2S: true,  hasPool: false },
            { ox:  15.5, oz: -14.0, w: 10.0, h: 3.8, d: 8.0, rot90: false, is2S: false, hasPool: true  },
            { ox:  -1.5, oz:   1.5, w: 9.8,  h: 3.7, d: 8.0, rot90: false, is2S: false, hasPool: false },
            { ox: -17.0, oz:  17.0, w: 9.6,  h: 3.7, d: 7.8, rot90: false, is2S: false, hasPool: false },
            { ox:  16.5, oz:  16.5, w: 10.2, h: 3.8, d: 8.2, rot90: true,  is2S: false, hasPool: false }
        ];
    }

    houses.forEach((hDef, hIdx) => {
        const hash = Math.abs(gx * 7 + gz * 13 + idx + hIdx * 5);
        // הזזה טבעית קלה כדי שלא ייראה מסודר מדי כמו סרגל
        const jx = Math.sin(gx * 9.1 + hIdx * 2.3) * 1.3;
        const jz = Math.cos(gz * 11.7 + hIdx * 1.9) * 1.3;
        const hx = bx + hDef.ox + jx;
        const hz = bz + hDef.oz + jz;

        const wIdx = hash % a.wallMats.length;
        const rIdx = (hash + hIdx) % a.roofMats.length;
        const isFlat = (hash % 4) === 0;

        // גוף הבית הפשוט והנקי + כרכוב אבן בהיר
        wallBuckets[wIdx].push({ x: hx, y: hDef.h * 0.5, z: hz, sx: hDef.w, sy: hDef.h, sz: hDef.d });
        trimCornices.push({ x: hx, y: hDef.h + 0.12, z: hz, sx: hDef.w + 0.45, sy: 0.24, sz: hDef.d + 0.45 });

        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(hx, hDef.h * 0.5, hz),
            new THREE.Vector3(hDef.w, hDef.h, hDef.d)
        ));
        footprints.push({
            minX: hx - hDef.w * 0.5 - 2.0,
            maxX: hx + hDef.w * 0.5 + 2.0,
            minZ: hz - hDef.d * 0.5 - 2.0,
            maxZ: hz + hDef.d * 0.5 + 2.0
        });

        let topY = hDef.h + 0.24;
        let topW = hDef.w;
        let topD = hDef.d;

        if (hDef.is2S) {
            const h2 = 2.6;
            topW = hDef.w * 0.72;
            topD = hDef.d * 0.74;
            wallBuckets[wIdx].push({ x: hx, y: topY + h2 * 0.5, z: hz, sx: topW, sy: h2, sz: topD });
            trimCornices.push({ x: hx, y: topY + h2 + 0.12, z: hz, sx: topW + 0.4, sy: 0.24, sz: topD + 0.4 });
            topY = topY + h2 + 0.24;
        }

        if (isFlat) {
            flatRoofs.push({ x: hx, y: topY + 0.12, z: hz, sx: topW + 0.25, sy: 0.24, sz: topD + 0.25 });
        } else {
            const roofH = Math.min(topW, topD) * 0.34;
            roofBuckets[rIdx].push({
                x: hx, y: topY, z: hz,
                ry: hDef.rot90 ? Math.PI / 2 : 0,
                sx: (hDef.rot90 ? topD : topW) + 0.6,
                sy: roofH,
                sz: (hDef.rot90 ? topW : topD) + 0.6
            });
        }

        if (hDef.hasPool) {
            const px = hx + (hx < bx ? 6.8 : -6.8);
            const pz = hz;
            if (Math.abs(px - bx) < 25) {
                poolBorders.push({ x: px, y: 0.08, z: pz, rx: -Math.PI / 2, sx: 4.4, sy: 6.8, sz: 1 });
                poolWaters.push({ x: px, y: 0.11, z: pz, rx: -Math.PI / 2, sx: 3.6, sy: 6.0, sz: 1 });
                footprints.push({ minX: px - 2.8, maxX: px + 2.8, minZ: pz - 4.0, maxZ: pz + 4.0 });
            }
}
});
// פיזור טבעי וחופשי של עצים (ללא שורות ישרות)
const trunks = [], oaks = [], pines = [], cypresses = [];
const treeSpots = [
[-23, -22], [-7, -23], [8, -21], [23, -22],
[-24,  -2], [-8,  -6], [9,   5], [24,  -3],
[-22,  22], [-6,  23], [8,  22], [23,  21]
];
treeSpots.forEach(([ox, oz], i) => {
const jx = Math.sin(gx * 13.7 + i * 2.1) * 2.1;
const jz = Math.cos(gz * 17.3 + i * 1.9) * 2.1;
const tx = bx + ox + jx;
const tz = bz + oz + jz;
const pad = 2.6;
for (let f = 0; f < footprints.length; f++) {
const fp = footprints[f];
if (tx > fp.minX - pad && tx < fp.maxX + pad && tz > fp.minZ - pad && tz < fp.maxZ + pad) return;
}
trunks.push({ x: tx, y: 1.25, z: tz, sx: 1, sy: 1, sz: 1 });
const treeType = (idx + i * 2) % 3;
if (treeType === 0) {
oaks.push({ x: tx, y: 3.35, z: tz, sx: 1, sy: 1, sz: 1 });
} else if (treeType === 1) {
pines.push(
{ x: tx, y: 2.8, z: tz, sx: 1.8, sy: 2.1, sz: 1.8 },
{ x: tx, y: 4.1, z: tz, sx: 1.35, sy: 1.9, sz: 1.35 },
{ x: tx, y: 5.3, z: tz, sx: 0.9, sy: 1.6, sz: 0.9 }
);
} else {
cypresses.push({ x: tx, y: 3.9, z: tz, sx: 1, sy: 1, sz: 1 });
}
});
buildBatchedInstances(group, a.unitBox, a.trimStoneMat, trimCornices);
buildBatchedInstances(group, a.unitBox, a.flatRoofMat, flatRoofs);
buildBatchedInstances(group, a.unitPlane, a.poolBorderMat, poolBorders);
buildBatchedInstances(group, a.unitPlane, a.poolWaterMat, poolWaters);
wallBuckets.forEach((items, i) => buildBatchedInstances(group, a.unitBox, a.wallMats[i], items));
roofBuckets.forEach((items, i) => buildBatchedInstances(group, a.gableRoofGeo, a.roofMats[i], items));
buildBatchedInstances(group, a.trunkGeo, a.trunkMat, trunks);
buildBatchedInstances(group, a.oakCrownGeo, a.oakMat, oaks);
buildBatchedInstances(group, a.pineTierGeo, a.pineMat, pines);
buildBatchedInstances(group, a.cypressCrownGeo, a.cypressMat, cypresses);
}