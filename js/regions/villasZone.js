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
    // חלון קטן ונקי באותו גוון זכוכית-צפחה של מבני העיר
    const cityWindowMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 }));
    const poleMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
    const sharedBulbMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const wallMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#e8d5b7', 'rgba(184, 156, 118, 0.28)', 'rgba(250, 240, 224, 0.28)', '#cbb28e'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#dfc5a2', 'rgba(176, 144, 102, 0.28)', 'rgba(245, 230, 208, 0.28)', '#bfa078'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#d6b892', 'rgba(166, 132, 92, 0.28)', 'rgba(238, 220, 194, 0.28)', '#b59268'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createVillaWallTex('#ede0cc', 'rgba(192, 172, 144, 0.25)', 'rgba(255, 248, 238, 0.28)', '#d2bfa2'), roughness: 0.82 }))
    ];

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
        poolWaterMat, poolBorderMat, cityWindowMat, poleMat, sharedBulbMat,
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

    const trimCornices = [];
    const patios = [];
    const pergolas = [];
    const flatRoofs = [];
    const poolBorders = [];
    const poolWaters = [];
    const smallWindows = [];
    const wallBuckets = a.wallMats.map(() => []);
    const roofBuckets = a.roofMats.map(() => []);

    const variant = Math.abs(gx + gz * 2 + idx) % 5;
    let estates;

    if (variant === 0) {
        estates = [
            { ox: -16.0, oz: -16.0, facingZ: -1, w: 10.2, h: 3.8, d: 8.4, hasWing: true,  hasPool: false },
            { ox:  16.0, oz: -16.0, facingZ: -1, w: 10.2, h: 3.8, d: 8.4, hasWing: false, hasPool: true  },
            { ox: -16.0, oz:  16.0, facingZ:  1, w: 10.2, h: 3.8, d: 8.4, hasWing: false, hasPool: true  },
            { ox:  16.0, oz:  16.0, facingZ:  1, w: 10.0, h: 3.8, d: 8.2, hasWing: true,  hasPool: false }
        ];
    } else if (variant === 1) {
        estates = [
            { ox: -18.5, oz: -17.0, facingZ: -1, w: 9.2, h: 3.6, d: 7.6, hasWing: false, hasPool: false },
            { ox:   0.0, oz: -17.5, facingZ: -1, w: 9.0, h: 3.6, d: 7.4, hasWing: false, hasPool: false },
            { ox:  18.5, oz: -17.0, facingZ: -1, w: 9.2, h: 3.6, d: 7.6, hasWing: false, hasPool: false },
            { ox: -15.5, oz:  16.0, facingZ:  1, w: 10.2, h: 3.8, d: 8.2, hasWing: true, hasPool: false },
            { ox:  15.5, oz:  16.0, facingZ:  1, w: 10.2, h: 3.8, d: 8.2, hasWing: true, hasPool: false }
        ];
    } else if (variant === 2) {
        estates = [
            { ox: -16.2, oz: -15.8, facingZ: -1, w: 9.8, h: 3.8, d: 8.2, hasWing: false, hasPool: true },
            { ox:  16.2, oz: -15.8, facingZ: -1, w: 10.0, h: 3.8, d: 8.4, hasWing: true, hasPool: false },
            { ox: -16.2, oz:  15.8, facingZ:  1, w: 10.0, h: 3.8, d: 8.4, hasWing: true, hasPool: false },
            { ox:  16.2, oz:  15.8, facingZ:  1, w: 9.8, h: 3.8, d: 8.2, hasWing: false, hasPool: true }
        ];
    } else if (variant === 3) {
        estates = [
            { ox: -15.5, oz: -16.0, facingZ: -1, w: 10.2, h: 3.8, d: 8.2, hasWing: true, hasPool: false },
            { ox:  15.5, oz: -16.0, facingZ: -1, w: 10.2, h: 3.8, d: 8.2, hasWing: true, hasPool: false },
            { ox: -18.5, oz:  17.0, facingZ:  1, w: 9.2, h: 3.6, d: 7.6, hasWing: false, hasPool: false },
            { ox:   0.0, oz:  17.5, facingZ:  1, w: 9.0, h: 3.6, d: 7.4, hasWing: false, hasPool: false },
            { ox:  18.5, oz:  17.0, facingZ:  1, w: 9.2, h: 3.6, d: 7.6, hasWing: false, hasPool: false }
        ];
    } else {
        estates = [
            { ox: -16.0, oz: -15.5, facingZ: -1, w: 11.4, h: 4.0, d: 9.0, hasWing: true, hasPool: true },
            { ox:  16.0, oz: -15.5, facingZ: -1, w: 11.0, h: 4.0, d: 8.8, hasWing: true, hasPool: false },
            { ox:   0.0, oz:  15.5, facingZ:  1, w: 12.6, h: 4.2, d: 9.4, hasWing: true, hasPool: true }
        ];
    }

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

        const hx = cx - (est.hasPool ? 2.2 : 0);
        const hz = cz;

        wallBuckets[wIdx].push({ x: hx, y: 0.28 + est.h * 0.5, z: hz, sx: est.w, sy: est.h, sz: est.d });
        trimCornices.push({ x: hx, y: 0.28 + est.h + 0.16, z: hz, sx: est.w + 0.55, sy: 0.32, sz: est.d + 0.55 });

        // מדי פעם חלון קטן ונקי (בדיוק כמו של מבני העיר) בחזית הווילה
        if ((hash + eIdx) % 3 !== 1) {
            const sideSign = ((hash + eIdx) % 2 === 0) ? 1 : -1;
            smallWindows.push({
                x: hx + sideSign * (est.w * 0.24),
                y: 0.28 + est.h * 0.54,
                z: hz + doorDir * (est.d * 0.5 + 0.03),
                sx: 0.9,
                sy: 0.85,
                sz: 0.08
            });
        }

        let totalW = est.w;
        let centerShiftX = 0;
        if (est.hasWing) {
            const wingW = 4.2;
            const wingH = 3.0;
            const wingD = est.d * 0.76;
            const wingX = hx - est.w * 0.5 - wingW * 0.5 + 0.1;
            wallBuckets[wIdx].push({ x: wingX, y: 0.28 + wingH * 0.5, z: hz, sx: wingW, sy: wingH, sz: wingD });
            trimCornices.push({ x: wingX, y: 0.28 + wingH + 0.15, z: hz, sx: wingW + 0.4, sy: 0.3, sz: wingD + 0.4 });
            totalW += wingW;
            centerShiftX = -wingW * 0.5;
        }

        patios.push({
            x: hx + centerShiftX,
            y: 0.14,
            z: hz + doorDir * 0.6,
            sx: totalW + 2.4,
            sy: 0.28,
            sz: est.d + 3.2
        });

        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(hx + centerShiftX, 0.28 + est.h * 0.5, hz),
            new THREE.Vector3(totalW, est.h, est.d)
        ));
        footprints.push({
            minX: hx - est.w * 0.5 - (est.hasWing ? 5.2 : 1.8),
            maxX: hx + est.w * 0.5 + 1.8,
            minZ: hz - est.d * 0.5 - 2.2,
            maxZ: hz + est.d * 0.5 + 2.2
        });

        const pergZ = hz + doorDir * (est.d * 0.5 + 1.2);
        trimCornices.push(
            { x: hx - est.w * 0.3, y: 0.28 + 1.45, z: pergZ, sx: 0.42, sy: 2.9, sz: 0.42 },
            { x: hx + est.w * 0.3, y: 0.28 + 1.45, z: pergZ, sx: 0.42, sy: 2.9, sz: 0.42 }
        );
        pergolas.push({
            x: hx, y: 0.28 + 3.02, z: pergZ - doorDir * 0.5,
            sx: est.w * 0.7, sy: 0.28, sz: 2.4
        });

        let topY = 0.28 + est.h + 0.32;
        let topW = est.w;
        let topD = est.d;
        if (is2S) {
            const h2 = 2.7;
            topW = est.w * 0.68;
            topD = est.d * 0.74;
            const hx2 = hx + 0.5;
            wallBuckets[wIdx].push({ x: hx2, y: topY + h2 * 0.5, z: hz, sx: topW, sy: h2, sz: topD });
            trimCornices.push({ x: hx2, y: topY + h2 + 0.15, z: hz, sx: topW + 0.45, sy: 0.3, sz: topD + 0.45 });

            // מדי פעם חלון קטן בקומה השנייה
            if ((hash + eIdx) % 4 === 0) {
                smallWindows.push({
                    x: hx2,
                    y: topY + h2 * 0.52,
                    z: hz + doorDir * (topD * 0.5 + 0.03),
                    sx: 0.85,
                    sy: 0.8,
                    sz: 0.08
                });
            }
            topY = topY + h2 + 0.3;
        }

        if (isFlat) {
            flatRoofs.push({ x: hx + (is2S ? 0.5 : 0), y: topY + 0.14, z: hz, sx: topW + 0.25, sy: 0.28, sz: topD + 0.25 });
        } else {
            const roofH = Math.min(topW, topD) * 0.34;
            roofBuckets[rIdx].push({
                x: hx + (is2S ? 0.5 : 0), y: topY, z: hz,
                ry: rot90 ? Math.PI / 2 : 0,
                sx: (rot90 ? topD : topW) + 0.5,
                sy: roofH,
                sz: (rot90 ? topW : topD) + 0.5
            });
        }

        if (est.hasPool) {
            const px = cx + (variant === 4 && eIdx === 2 ? 10.5 : 6.2);
            const pz = cz;
            poolBorders.push({ x: px, y: 0.08, z: pz, rx: -Math.PI / 2, sx: 4.8, sy: 7.6, sz: 1 });
            poolWaters.push({ x: px, y: 0.11, z: pz, rx: -Math.PI / 2, sx: 3.9, sy: 6.7, sz: 1 });
            footprints.push({ minX: px - 3.0, maxX: px + 3.0, minZ: pz - 4.4, maxZ: pz + 4.4 });
        }
    });

    // פיזור טבעי ולא-סימטרי של עצים (ללא שורות ישרות!)
    const trunks = [], oaks = [], pines = [], cypresses = [];
    const organicTreeSpots = [
        [-24.5, -21.0], [-10.5, -24.5], [5.5, -22.5], [22.0, -24.0],
        [-25.0,  -4.5], [-6.5,   -2.5],  [8.0,  1.5],  [24.5,  -6.0],
        [-22.5,  11.0], [-11.5,  24.0],  [3.5,  21.5], [21.5,  23.5],
        [-3.0,    9.5], [24.0,   10.5]
    ];

    organicTreeSpots.forEach(([ox, oz], i) => {
        const jx = Math.sin(gx * 13.7 + i * 2.1) * 1.6;
        const jz = Math.cos(gz * 17.3 + i * 1.9) * 1.6;
        const tx = bx + ox + jx;
        const tz = bz + oz + jz;

        const pad = 2.4;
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

    buildBatchedInstances(group, a.unitBox, a.patioStoneMat, patios);
    buildBatchedInstances(group, a.unitBox, a.trimStoneMat, trimCornices);
    buildBatchedInstances(group, a.unitBox, a.woodPergolaMat, pergolas);
    buildBatchedInstances(group, a.unitBox, a.flatRoofMat, flatRoofs);
    buildBatchedInstances(group, a.unitBox, a.cityWindowMat, smallWindows);
    buildBatchedInstances(group, a.unitPlane, a.poolBorderMat, poolBorders);
    buildBatchedInstances(group, a.unitPlane, a.poolWaterMat, poolWaters);

wallBuckets.forEach((items, i) => buildBatchedInstances(group, a.unitBox, a.wallMats[i], items));
roofBuckets.forEach((items, i) => buildBatchedInstances(group, a.gableRoofGeo, a.roofMats[i], items));
buildBatchedInstances(group, a.trunkGeo, a.trunkMat, trunks);
buildBatchedInstances(group, a.oakCrownGeo, a.oakMat, oaks);
buildBatchedInstances(group, a.pineTierGeo, a.pineMat, pines);
buildBatchedInstances(group, a.cypressCrownGeo, a.cypressMat, cypresses);
}