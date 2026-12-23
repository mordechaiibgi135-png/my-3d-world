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

    ctx.fillStyle = '#387632';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(38, 86, 33, 0.45)' : 'rgba(72, 138, 63, 0.38)');
        grad.addColorStop(1, 'rgba(56, 118, 50, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1500; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(30, 72, 26, 0.6)';
        else if (t === 1) ctx.fillStyle = 'rgba(84, 152, 74, 0.45)';
        else ctx.fillStyle = 'rgba(62, 126, 54, 0.5)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function createVillaFacadeTex(wallHex, trimHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 128);

    for (let i = 0; i < 400; i++) {
        const x = (i * 137) % 256;
        const y = (i * 251) % 128;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(120,105,85,0.06)' : 'rgba(255,255,255,0.14)';
        ctx.fillRect(x, y, 2, 2);
    }

    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 107, 256, 21);

    const drawWindow = (wx, wy, ww, wh) => {
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + ww * 0.5, wy);
        ctx.lineTo(wx + ww * 0.18, wy + wh);
        ctx.lineTo(wx, wy + wh);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    };

    drawWindow(24, 33, 59, 46);
    drawWindow(173, 33, 59, 46);

    ctx.fillStyle = '#475569';
    ctx.fillRect(108, 37, 40, 91);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(111, 40, 34, 88);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(138, 84, 3, 6);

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
    tex.repeat.set(1.5, 1.5);
    return tex;
}

function createPavingTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#a8a29e';
    ctx.lineWidth = 2;
    for (let y = 0; y < 128; y += 32) {
        for (let x = 0; x < 128; x += 32) {
            ctx.strokeRect(x + 1, y + 1, 30, 30);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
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
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.75));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 7));

    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 5));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));

    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: createMidVillaGrassTexture() }));
    const pavingMat = markShared(new THREE.MeshLambertMaterial({ map: createPavingTex() }));
    const flatRoofMat = markShared(new THREE.MeshLambertMaterial({ color: 0x475569 }));
    const gardenWallMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
    const woodPergolaMat = markShared(new THREE.MeshLambertMaterial({ color: 0x78350f }));
    const poolWaterMat = markShared(new THREE.MeshLambertMaterial({ color: 0x06b6d4 }));
    const poolBorderMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
    const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const sharedBulbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const wallMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#faf8f5', '#cbd5e1') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#f5ede0', '#d6c7b2') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#f1f5f9', '#94a3b8') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#f8f4ec', '#cbbba0') }))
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
        poleGeo, bulbGeo, grassMat, pavingMat, flatRoofMat, gardenWallMat, woodPergolaMat,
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
export function buildVillasSlot(group, colliders, lamps, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    const wCount = a.wallMats.length;
    const footprints = [];

    const grass = new THREE.Mesh(a.unitPlane, a.grassMat);
    grass.scale.set(75, 75, 1);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(bx, 0.06, bz);
    group.add(grass);

    addVillaStreetLamps(group, lamps, bx, bz, a);

    // מערכי איחוד ל-InstancedMesh (מוריד מ-90 קריאות ציור ל-12 בלבד!)
    const gardenWalls = [];
    const pergolas = [];
    const flatRoofs = [];
    const pavings = [];
    const poolBorders = [];
    const poolWaters = [];
    const wallBuckets = a.wallMats.map(() => []);
    const roofBuckets = a.roofMats.map(() => []);

    const estates = [
        { ox: -16.5, oz: -16.5, facingZ: -1, w: 10.2, h: 3.8, d: 8.2 },
        { ox:  16.5, oz: -16.5, facingZ: -1, w: 10.6, h: 3.8, d: 8.4 },
        { ox: -16.5, oz:  16.5, facingZ:  1, w: 10.4, h: 3.8, d: 8.2 },
        { ox:  16.5, oz:  16.5, facingZ:  1, w: 10.0, h: 3.8, d: 8.0 }
    ];

    const plotR = 12.2;
    const wallH = 1.05;

    estates.forEach((est, eIdx) => {
        const hash = Math.abs(gx * 7 + gz * 13 + idx + eIdx * 5);
        const cx = bx + est.ox;
        const cz = bz + est.oz;
        const doorDir = est.facingZ;
        const wIdx = hash % wCount;
        const rIdx = (hash + eIdx) % 4;
        const isFlat = (hash % 3) === 0;
        const rot90 = (hash % 2) === 1;
        const is2S = (hash % 2) === 0;
        const hasPool = ((hash + eIdx) % 2) === 0;

        // חומות גינה (מאוחדות ל-InstancedMesh אחד)
        gardenWalls.push(
            { x: cx - plotR, y: wallH * 0.5, z: cz, sx: 0.35, sy: wallH, sz: plotR * 2 },
            { x: cx + plotR, y: wallH * 0.5, z: cz, sx: 0.35, sy: wallH, sz: plotR * 2 },
            { x: cx, y: wallH * 0.5, z: cz - doorDir * plotR, sx: plotR * 2, sy: wallH, sz: 0.35 },
            { x: cx - 7.1, y: wallH * 0.5, z: cz + doorDir * plotR, sx: 10.2, sy: wallH, sz: 0.35 },
            { x: cx + 7.1, y: wallH * 0.5, z: cz + doorDir * plotR, sx: 10.2, sy: wallH, sz: 0.35 }
        );

        // שביל גישה מרוצף
        const pathLen = 8.5;
        pavings.push({
            x: cx, y: 0.09, z: cz + doorDir * (plotR - pathLen * 0.5),
            rx: -Math.PI / 2, sx: 3.4, sy: pathLen, sz: 1
        });

        // מבנה הווילה + תיבת התנגשות בודדת ויעילה לכל בית
        const hx = cx - (hasPool ? 2.2 : 0);
        const hz = cz - doorDir * 2.5;
        wallBuckets[wIdx].push({ x: hx, y: est.h * 0.5, z: hz, sx: est.w, sy: est.h, sz: est.d });
        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(hx, est.h * 0.5, hz),
            new THREE.Vector3(est.w, est.h, est.d)
        ));
        footprints.push({
            minX: hx - est.w * 0.5 - 1.5,
            maxX: hx + est.w * 0.5 + 1.5,
            minZ: hz - est.d * 0.5 - 1.5,
            maxZ: hz + est.d * 0.5 + 1.5
        });

        // פרגולת עץ מעל הכניסה
        const pergZ = hz + doorDir * (est.d * 0.5 + 1.2);
        pergolas.push(
            { x: hx - est.w * 0.32, y: 1.4, z: pergZ, sx: 0.24, sy: 2.8, sz: 0.24 },
            { x: hx + est.w * 0.32, y: 1.4, z: pergZ, sx: 0.24, sy: 2.8, sz: 0.24 },
            { x: hx, y: 2.85, z: pergZ - doorDir * 0.5, sx: est.w * 0.72, sy: 0.22, sz: 2.4 }
        );

        // קומה שנייה + גג
        let topY = est.h;
        let topW = est.w;
        let topD = est.d;
        if (is2S) {
            const h2 = 2.8;
            topW = est.w * 0.74;
            topD = est.d * 0.76;
            wallBuckets[wIdx].push({ x: hx, y: est.h + h2 * 0.5, z: hz, sx: topW, sy: h2, sz: topD });
            topY = est.h + h2;
        }

        if (isFlat) {
            flatRoofs.push({ x: hx, y: topY + 0.2, z: hz, sx: topW + 0.6, sy: 0.4, sz: topD + 0.6 });
        } else {
            const roofH = Math.min(topW, topD) * 0.34;
            roofBuckets[rIdx].push({
                x: hx, y: topY, z: hz,
                ry: rot90 ? Math.PI / 2 : 0,
                sx: (rot90 ? topD : topW) + 0.7,
                sy: roofH,
                sz: (rot90 ? topW : topD) + 0.7
            });
        }

        // בריכת שחייה פרטית
        if (hasPool) {
            const px = cx + 6.8;
            const pz = cz - doorDir * 1.5;
            poolBorders.push({ x: px, y: 0.08, z: pz, rx: -Math.PI / 2, sx: 5.4, sy: 8.2, sz: 1 });
            poolWaters.push({ x: px, y: 0.1, z: pz, rx: -Math.PI / 2, sx: 4.4, sy: 7.2, sz: 1 });
            footprints.push({ minX: px - 3.2, maxX: px + 3.2, minZ: pz - 4.6, maxZ: pz + 4.6 });
        }
    });

    // עצים מאוחדים ב-InstancedMesh (ללא חפיפה עם הבתים והבריכות)
    const trunks = [], oaks = [], pines = [], cypresses = [];
    const treeSpots = [
        [-24, -22], [-8, -22], [8, -22], [24, -22],
        [-24,  22], [-8,  22], [8,  22], [24,  22],
        [-22,  -8], [22,  -8], [-22,  8], [22,  8]
    ];

    treeSpots.forEach(([ox, oz], i) => {
        const tx = bx + ox;
        const tz = bz + oz;
        const pad = 2.4;
        for (let f = 0; f < footprints.length; f++) {
            const fp = footprints[f];
            if (tx > fp.minX - pad && tx < fp.maxX + pad && tz > fp.minZ - pad && tz < fp.maxZ + pad) return;
        }
        trunks.push({ x: tx, y: 1.25, z: tz, sx: 1, sy: 1, sz: 1 });
        const treeType = (idx + i) % 3;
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

    buildBatchedInstances(group, a.unitBox, a.gardenWallMat, gardenWalls);
    buildBatchedInstances(group, a.unitBox, a.woodPergolaMat, pergolas);
    buildBatchedInstances(group, a.unitBox, a.flatRoofMat, flatRoofs);
    buildBatchedInstances(group, a.unitPlane, a.pavingMat, pavings);
    buildBatchedInstances(group, a.unitPlane, a.poolBorderMat, poolBorders);
    buildBatchedInstances(group, a.unitPlane, a.poolWaterMat, poolWaters);

    wallBuckets.forEach((items, i) => buildBatchedInstances(group, a.unitBox, a.wallMats[i], items));
    roofBuckets.forEach((items, i) => buildBatchedInstances(group, a.gableRoofGeo, a.roofMats[i], items));

    buildBatchedInstances(group, a.trunkGeo, a.trunkMat, trunks);
    buildBatchedInstances(group, a.oakCrownGeo, a.oakMat, oaks);
    buildBatchedInstances(group, a.pineTierGeo, a.pineMat, pines);
    buildBatchedInstances(group, a.cypressCrownGeo, a.cypressMat, cypresses);
}
