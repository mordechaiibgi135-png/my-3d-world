import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// דשא ירוק-רענן ומואר התואם לפלטת הצבעים החיה של שאר העולם
function createMidVillaGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#4d8b3e';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 36 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(62, 118, 49, 0.42)' : 'rgba(104, 166, 84, 0.35)');
        grad.addColorStop(1, 'rgba(77, 139, 62, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1500; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(52, 102, 41, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(116, 178, 94, 0.45)';
        else ctx.fillStyle = 'rgba(86, 148, 68, 0.5)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טיח ים-תיכוני חם ובהיר (באותה שפה של מבני החוף והעיר)
function createCleanVillaWallTex(baseHex, darkHex, lightHex) {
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
        const rad = 18 + (i % 4) * 8;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? darkHex : lightHex);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 450; i++) {
        const x = (i * 131 + Math.sin(i * 0.9) * 29 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.3) * 29 + size) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(140, 120, 95, 0.06)' : 'rgba(255, 255, 255, 0.16)';
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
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
    const pineTierGeo = markShared(new THREE.ConeGeometry(1.0, 1.0, 7));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.75));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 8));

    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 6));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));

    // MeshStandardMaterial עם roughness מותאם (בדיוק כמו שאר האזורים החדשים!)
    const grassMat = markShared(new THREE.MeshStandardMaterial({ map: createMidVillaGrassTexture(), roughness: 0.9 }));
    const flatRoofMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 }));
    const gardenWallMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 }));
    const woodPergolaMat = markShared(new THREE.MeshStandardMaterial({ color: 0x9c6f44, roughness: 0.8 }));
    const poolWaterMat = markShared(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 }));
    const poolBorderMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }));
    const windowGlassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x254466, roughness: 0.2 }));
    const windowFrameMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 }));
    const poleMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }));
    const sharedBulbMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    // פלטת טיח חמה ומוארת (לבן-שמנת, חול-קרם, אבן חמה ושנהב)
    const wallMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createCleanVillaWallTex('#fcfaf6', 'rgba(226, 218, 204, 0.22)', 'rgba(255, 255, 255, 0.28)'), roughness: 0.65 })),
        markShared(new THREE.MeshStandardMaterial({ map: createCleanVillaWallTex('#f7eedf', 'rgba(218, 202, 176, 0.22)', 'rgba(255, 252, 244, 0.28)'), roughness: 0.65 })),
        markShared(new THREE.MeshStandardMaterial({ map: createCleanVillaWallTex('#f3ead8', 'rgba(212, 198, 172, 0.22)', 'rgba(255, 250, 242, 0.28)'), roughness: 0.65 })),
        markShared(new THREE.MeshStandardMaterial({ map: createCleanVillaWallTex('#f5f7fa', 'rgba(212, 220, 228, 0.20)', 'rgba(255, 255, 255, 0.28)'), roughness: 0.65 }))
    ];

    // גגות רעפים חמים וים-תיכוניים (טרקוטה, חמרה, צפחה בהירה)
    const roofMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createDenseRoofTilesTex('#c2410c', '#7c2d12', '#ea580c'), roughness: 0.7 })),
        markShared(new THREE.MeshStandardMaterial({ map: createDenseRoofTilesTex('#b45309', '#78350f', '#d97706'), roughness: 0.7 })),
        markShared(new THREE.MeshStandardMaterial({ map: createDenseRoofTilesTex('#dc2626', '#991b1b', '#ef4444'), roughness: 0.7 })),
        markShared(new THREE.MeshStandardMaterial({ map: createDenseRoofTilesTex('#475569', '#1e293b', '#64748b'), roughness: 0.7 }))
    ];

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.88 }));
    const pineMat = markShared(new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.75, flatShading: true }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.75, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x256d29, roughness: 0.75, flatShading: true }));

    cachedVillaAssets = {
        unitBox, unitPlane, gableRoofGeo, trunkGeo, pineTierGeo, oakCrownGeo, cypressCrownGeo,
        poleGeo, bulbGeo, grassMat, flatRoofMat, gardenWallMat, woodPergolaMat,
        poolWaterMat, poolBorderMat, windowGlassMat, windowFrameMat, poleMat, sharedBulbMat,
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

    const gardenWalls = [];
    const pergolas = [];
    const flatRoofs = [];
    const poolBorders = [];
    const poolWaters = [];
    const winFrames = [];
    const winGlasses = [];
    const wallBuckets = a.wallMats.map(() => []);
    const roofBuckets = a.roofMats.map(() => []);

    const layoutMode = Math.abs(gx * 3 + gz * 7 + idx) % 5;
    let estates;

    if (layoutMode === 0) {
        estates = [
            { ox: -16.5, oz: -16.0, facingZ: -1, w: 10.6, h: 3.7, d: 8.4, plotW: 12.2, plotD: 12.0, hasWing: true },
            { ox:  16.5, oz: -16.0, facingZ: -1, w: 10.2, h: 3.7, d: 8.0, plotW: 12.2, plotD: 12.0, hasWing: true },
            { ox:   0.0, oz:  16.0, facingZ:  1, w: 11.4, h: 3.8, d: 8.6, plotW: 25.0, plotD: 12.0, hasWing: true }
        ];
    } else if (layoutMode === 1 || layoutMode === 3) {
        estates = [
            { ox: -16.2, oz: -16.2, facingZ: -1, w: 9.6, h: 3.6, d: 7.8, plotW: 12.2, plotD: 12.2, hasWing: true },
            { ox:  16.2, oz: -16.2, facingZ: -1, w: 9.8, h: 3.6, d: 8.0, plotW: 12.2, plotD: 12.2, hasWing: false },
            { ox: -16.2, oz:  16.2, facingZ:  1, w: 9.8, h: 3.6, d: 8.0, plotW: 12.2, plotD: 12.2, hasWing: false },
            { ox:  16.2, oz:  16.2, facingZ:  1, w: 9.4, h: 3.6, d: 7.6, plotW: 12.2, plotD: 12.2, hasWing: true }
        ];
    } else {
        estates = [
            { ox: -18.5, oz: -17.5, facingZ: -1, w: 8.8, h: 3.5, d: 7.2, plotW: 10.2, plotD: 11.0, hasWing: false },
            { ox:   0.0, oz: -18.0, facingZ: -1, w: 8.6, h: 3.5, d: 7.0, plotW:  8.0, plotD: 10.5, hasWing: false },
            { ox:  18.5, oz: -17.5, facingZ: -1, w: 9.0, h: 3.5, d: 7.4, plotW: 10.2, plotD: 11.0, hasWing: false },
            { ox: -16.0, oz:  16.5, facingZ:  1, w: 9.8, h: 3.6, d: 7.8, plotW: 12.5, plotD: 11.5, hasWing: true },
            { ox:  16.0, oz:  16.5, facingZ:  1, w: 9.6, h: 3.6, d: 7.8, plotW: 12.5, plotD: 11.5, hasWing: true }
        ];
    }

    const wallH = 0.88;

    const add3DWindow = (wx, wy, wz, ww, wh, dirZ) => {
        winFrames.push({ x: wx, y: wy, z: wz, sx: ww + 0.16, sy: wh + 0.16, sz: 0.08 });
        winGlasses.push({ x: wx, y: wy, z: wz + dirZ * 0.02, sx: ww, sy: wh, sz: 0.09 });
    };

    estates.forEach((est, eIdx) => {
        const hash = Math.abs(gx * 7 + gz * 13 + idx + eIdx * 5);
        const cx = bx + est.ox;
        const cz = bz + est.oz;
        const doorDir = est.facingZ;
        const pW = est.plotW;
        const pD = est.plotD;
        const wIdx = hash % wCount;
        const rIdx = (hash + eIdx) % 4;
        const isFlat = (hash % 3) === 0;
        const rot90 = (hash % 2) === 1;
        const is2S = (hash % 2) === 0;
        const hasPool = (est.plotW >= 11.5) && ((hash + eIdx) % 2 === 0);

        const sideSeg = Math.max(2.0, (pW * 2 - 4.0) * 0.5);
        gardenWalls.push(
            { x: cx - pW, y: wallH * 0.5, z: cz, sx: 0.28, sy: wallH, sz: pD * 2 },
            { x: cx + pW, y: wallH * 0.5, z: cz, sx: 0.28, sy: wallH, sz: pD * 2 },
            { x: cx, y: wallH * 0.5, z: cz - doorDir * pD, sx: pW * 2, sy: wallH, sz: 0.28 },
            { x: cx - (pW - sideSeg * 0.5), y: wallH * 0.5, z: cz + doorDir * pD, sx: sideSeg, sy: wallH, sz: 0.28 },
            { x: cx + (pW - sideSeg * 0.5), y: wallH * 0.5, z: cz + doorDir * pD, sx: sideSeg, sy: wallH, sz: 0.28 }
        );

        const hx = cx - (hasPool ? 2.1 : 0);
        const hz = cz - doorDir * 1.5;
        wallBuckets[wIdx].push({ x: hx, y: est.h * 0.5, z: hz, sx: est.w, sy: est.h, sz: est.d });

        const frontZ = hz + doorDir * (est.d * 0.5 + 0.02);
        add3DWindow(hx - est.w * 0.24, 1.85, frontZ, 1.65, 1.15, doorDir);
        add3DWindow(hx + est.w * 0.24, 1.85, frontZ, 1.65, 1.15, doorDir);

        let totalW = est.w;
        let centerShiftX = 0;
        if (est.hasWing) {
            const wingW = 3.8;
            const wingH = 2.9;
            const wingD = est.d * 0.72;
            const wingX = hx - est.w * 0.5 - wingW * 0.5 + 0.1;
            wallBuckets[wIdx].push({ x: wingX, y: wingH * 0.5, z: hz, sx: wingW, sy: wingH, sz: wingD });
            flatRoofs.push({ x: wingX, y: wingH + 0.15, z: hz, sx: wingW + 0.35, sy: 0.3, sz: wingD + 0.35 });
            totalW += wingW;
            centerShiftX = -wingW * 0.5;
        }

        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(hx + centerShiftX, est.h * 0.5, hz),
            new THREE.Vector3(totalW, est.h, est.d)
        ));
        footprints.push({
            minX: hx - est.w * 0.5 - (est.hasWing ? 4.8 : 1.4),
            maxX: hx + est.w * 0.5 + 1.4,
            minZ: hz - est.d * 0.5 - 1.4,
            maxZ: hz + est.d * 0.5 + 1.4
        });

        const pergZ = hz + doorDir * (est.d * 0.5 + 1.0);
        pergolas.push(
            { x: hx - est.w * 0.28, y: 1.3, z: pergZ, sx: 0.2, sy: 2.6, sz: 0.2 },
            { x: hx + est.w * 0.28, y: 1.3, z: pergZ, sx: 0.2, sy: 2.6, sz: 0.2 },
            { x: hx, y: 2.65, z: pergZ - doorDir * 0.4, sx: est.w * 0.64, sy: 0.18, sz: 2.0 }
        );

        let topY = est.h;
        let topW = est.w;
        let topD = est.d;
        if (is2S) {
            const h2 = 2.6;
            topW = est.w * 0.68;
            topD = est.d * 0.74;
            const hx2 = hx + 0.5;
            wallBuckets[wIdx].push({ x: hx2, y: est.h + h2 * 0.5, z: hz, sx: topW, sy: h2, sz: topD });
            add3DWindow(hx2, est.h + h2 * 0.52, hz + doorDir * (topD * 0.5 + 0.02), 2.1, 1.05, doorDir);
            topY = est.h + h2;
        }

        if (isFlat) {
            flatRoofs.push({ x: hx + (is2S ? 0.5 : 0), y: topY + 0.17, z: hz, sx: topW + 0.45, sy: 0.34, sz: topD + 0.45 });
        } else {
            const roofH = Math.min(topW, topD) * 0.32;
            roofBuckets[rIdx].push({
                x: hx + (is2S ? 0.5 : 0), y: topY, z: hz,
                ry: rot90 ? Math.PI / 2 : 0,
                sx: (rot90 ? topD : topW) + 0.55,
                sy: roofH,
                sz: (rot90 ? topW : topD) + 0.55
            });
        }

        if (hasPool) {
            const px = cx + (est.plotW > 20 ? 11.5 : 6.6);
            const pz = cz - doorDir * 1.0;
            poolBorders.push({ x: px, y: 0.08, z: pz, rx: -Math.PI / 2, sx: 4.8, sy: 7.4, sz: 1 });
            poolWaters.push({ x: px, y: 0.1, z: pz, rx: -Math.PI / 2, sx: 4.0, sy: 6.6, sz: 1 });
            footprints.push({ minX: px - 3.0, maxX: px + 3.0, minZ: pz - 4.2, maxZ: pz + 4.2 });
        }
    });

    const trunks = [], oaks = [], pines = [], cypresses = [];
    const treeSpots = [
        [-24, -22], [-9, -22], [9, -22], [24, -22],
        [-24,  22], [-9,  22], [9,  22], [24,  22],
        [-23,   0], [0,    0], [23,   0]
    ];

    treeSpots.forEach(([ox, oz], i) => {
        const tx = bx + ox;
        const tz = bz + oz;
        const pad = 2.3;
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
    buildBatchedInstances(group, a.unitBox, a.windowFrameMat, winFrames);
    buildBatchedInstances(group, a.unitBox, a.windowGlassMat, winGlasses);
    buildBatchedInstances(group, a.unitPlane, a.poolBorderMat, poolBorders);
    buildBatchedInstances(group, a.unitPlane, a.poolWaterMat, poolWaters);

    wallBuckets.forEach((items, i) => buildBatchedInstances(group, a.unitBox, a.wallMats[i], items));
    roofBuckets.forEach((items, i) => buildBatchedInstances(group, a.gableRoofGeo, a.roofMats[i], items));

    buildBatchedInstances(group, a.trunkGeo, a.trunkMat, trunks);
    buildBatchedInstances(group, a.oakCrownGeo, a.oakMat, oaks);
    buildBatchedInstances(group, a.pineTierGeo, a.pineMat, pines);
    buildBatchedInstances(group, a.cypressCrownGeo, a.cypressMat, cypresses);
}
