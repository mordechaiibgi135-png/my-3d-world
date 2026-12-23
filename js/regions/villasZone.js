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

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(30, 72, 26, 0.65)';
        else if (t === 1) ctx.fillStyle = 'rgba(84, 152, 74, 0.5)';
        else ctx.fillStyle = 'rgba(62, 126, 54, 0.55)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טקסטורת חזית וילה ריאליסטית (טיח בהיר + פס אבן תחתון + חלונות עם מסגרת והשתקפות + דלת עץ)
function createVillaFacadeTex(wallHex, trimHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 512, 256);

    // טקסטורת טיח עדינה
    for (let i = 0; i < 900; i++) {
        const x = (i * 137) % 512;
        const y = (i * 251) % 256;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(120,105,85,0.06)' : 'rgba(255,255,255,0.14)';
        ctx.fillRect(x, y, 2, 2);
    }

    // פס אבן/צוקל תחתון
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 214, 512, 42);

    const drawWindow = (wx, wy, ww, wh) => {
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(wx, wy, ww, wh);
        // השתקפות זכוכית אלכסונית עדינה
        ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + ww * 0.5, wy);
        ctx.lineTo(wx + ww * 0.18, wy + wh);
        ctx.lineTo(wx, wy + wh);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
    };

    // שני חלונות סימטריים ודלת כניסה מעץ במרכז
    drawWindow(48, 66, 118, 92);
    drawWindow(346, 66, 118, 92);

    // דלת עץ מרכזית
    ctx.fillStyle = '#475569';
    ctx.fillRect(216, 74, 80, 182);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(222, 80, 68, 176);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(276, 168, 6, 12);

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

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.18, 0.3, 2.5, 6));
    const pineTierGeo = markShared(new THREE.ConeGeometry(1.0, 1.0, 7));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.75));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 8));

    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 6));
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
function addBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addSafeVariedTree(group, x, z, treeType, footprints, a) {
    const pad = 2.4;
    for (let i = 0; i < footprints.length; i++) {
        const fp = footprints[i];
        if (x > fp.minX - pad && x < fp.maxX + pad && z > fp.minZ - pad && z < fp.maxZ + pad) {
            return;
        }
    }

    const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
    trunk.position.set(x, 1.25, z);
    group.add(trunk);

    if (treeType === 0) {
        const crown = new THREE.Mesh(a.oakCrownGeo, a.oakMat);
        crown.position.set(x, 3.35, z);
        group.add(crown);
    } else if (treeType === 1) {
        [
            { y: 2.8, r: 1.8, h: 2.1 },
            { y: 4.1, r: 1.35, h: 1.9 },
            { y: 5.3, r: 0.9, h: 1.6 }
        ].forEach(tier => {
            const cone = new THREE.Mesh(a.pineTierGeo, a.pineMat);
            cone.scale.set(tier.r, tier.h, tier.r);
            cone.position.set(x, tier.y, z);
            group.add(cone);
        });
    } else {
        const cypress = new THREE.Mesh(a.cypressCrownGeo, a.cypressMat);
        cypress.position.set(x, 3.9, z);
        group.add(cypress);
    }
}

// וילה מרווחת ומהודרת בתוך חצר מגודרת עם שביל אבן, פרגולת עץ ובריכת שחייה אופציונלית!
function addLuxuryVillaEstate(group, colliders, footprints, cx, cz, cfg, a) {
    const { w, h, d, wallMat, roofMat, isFlat, rot90, is2S, hasPool, facingZ } = cfg;

    // 1. חומת חצר נמוכה ומסודרת סביב המגרש (24x24 מטר) עם פתח כניסה
    const plotR = 12.2;
    const wallH = 1.05;
    const doorDir = facingZ; // +1 פונה דרומה (+Z), -1 פונה צפונה (-Z)

    addBox(group, colliders, a.unitBox, cx - plotR, wallH * 0.5, cz, 0.35, wallH, plotR * 2, a.gardenWallMat, true);
    addBox(group, colliders, a.unitBox, cx + plotR, wallH * 0.5, cz, 0.35, wallH, plotR * 2, a.gardenWallMat, true);
    addBox(group, colliders, a.unitBox, cx, wallH * 0.5, cz - doorDir * plotR, plotR * 2, wallH, 0.35, a.gardenWallMat, true);

    // חזית החומה עם פתח לשביל הכניסה ברוחב 4 מטר
    addBox(group, colliders, a.unitBox, cx - 7.1, wallH * 0.5, cz + doorDir * plotR, 10.2, wallH, 0.35, a.gardenWallMat, true);
    addBox(group, colliders, a.unitBox, cx + 7.1, wallH * 0.5, cz + doorDir * plotR, 10.2, wallH, 0.35, a.gardenWallMat, true);

    // 2. שביל אבן מרוצף מהרחוב אל דלת הכניסה של הווילה
    const pathLen = 8.5;
    const path = new THREE.Mesh(a.unitPlane, a.pavingMat);
    path.scale.set(3.4, pathLen, 1);
    path.rotation.x = -Math.PI / 2;
    path.position.set(cx, 0.09, cz + doorDir * (plotR - pathLen * 0.5));
    group.add(path);

    // 3. מבנה הווילה עצמו (מוזז מעט לאחור כדי להשאיר חצר קדמית יפה)
    const hx = cx - (hasPool ? 2.2 : 0);
    const hz = cz - doorDir * 2.5;

    addBox(group, colliders, a.unitBox, hx, h * 0.5, hz, w, h, d, wallMat, true);
    footprints.push({
        minX: hx - w * 0.5 - 1.5,
        maxX: hx + w * 0.5 + 1.5,
        minZ: hz - d * 0.5 - 1.5,
        maxZ: hz + d * 0.5 + 1.5
    });

    // פרגולת עץ מעל מרפסת הכניסה
    const pergZ = hz + doorDir * (d * 0.5 + 1.2);
    [-w * 0.32, w * 0.32].forEach(ox => {
        addBox(group, colliders, a.unitBox, hx + ox, 1.4, pergZ, 0.24, 2.8, 0.24, a.woodPergolaMat, false);
    });
    addBox(group, colliders, a.unitBox, hx, 2.85, pergZ - doorDir * 0.5, w * 0.72, 0.22, 2.4, a.woodPergolaMat, false);

    // קומה שנייה + גג רעפים או גג שטוח מודרני
    let topY = h;
    let topW = w;
    let topD = d;

    if (is2S) {
        const h2 = 2.8;
        topW = w * 0.74;
        topD = d * 0.76;
        addBox(group, colliders, a.unitBox, hx, h + h2 * 0.5, hz, topW, h2, topD, wallMat, false);
        topY = h + h2;
    }

    if (isFlat) {
        addBox(group, colliders, a.unitBox, hx, topY + 0.2, hz, topW + 0.6, 0.4, topD + 0.6, a.flatRoofMat, false);
    } else {
        const roof = new THREE.Mesh(a.gableRoofGeo, roofMat);
        const roofH = Math.min(topW, topD) * 0.34;
        if (rot90) {
            roof.scale.set(topD + 0.7, roofH, topW + 0.7);
            roof.rotation.y = Math.PI / 2;
        } else {
            roof.scale.set(topW + 0.7, roofH, topD + 0.7);
        }
        roof.position.set(hx, topY, hz);
        group.add(roof);
    }

    // 4. בריכת שחייה פרטית בחצר הצדדית
    if (hasPool) {
        const px = cx + 6.8;
        const pz = cz - doorDir * 1.5;
        const border = new THREE.Mesh(a.unitPlane, a.poolBorderMat);
        border.scale.set(5.4, 8.2, 1);
        border.rotation.x = -Math.PI / 2;
        border.position.set(px, 0.08, pz);

        const water = new THREE.Mesh(a.unitPlane, a.poolWaterMat);
        water.scale.set(4.4, 7.2, 1);
        water.rotation.x = -Math.PI / 2;
        water.position.set(px, 0.1, pz);

        group.add(border, water);
        footprints.push({ minX: px - 3.2, maxX: px + 3.2, minZ: pz - 4.6, maxZ: pz + 4.6 });
    }
}
function addVillaStreetLamps(group, lamps, bx, bz, a) {
    const lampDefs = [
        { x: bx - 31.5, z: bz - 14, dx: -1, dz: 0 },
        { x: bx + 31.5, z: bz + 14, dx:  1, dz: 0 },
        { x: bx + 14, z: bz - 31.5, dx:  0, dz: -1 },
        { x: bx - 14, z: bz + 31.5, dx:  0, dz:  1 }
    ];

    const polesIM = new THREE.InstancedMesh(a.poleGeo, a.poleMat, lampDefs.length);
    const armsIM = new THREE.InstancedMesh(a.unitBox, a.poleMat, lampDefs.length);
    const bulbsIM = new THREE.InstancedMesh(a.bulbGeo, a.sharedBulbMat, lampDefs.length);
    const armLen = 1.6;

    for (let i = 0; i < lampDefs.length; i++) {
        const l = lampDefs[i];
        _dummy.rotation.set(0, 0, 0);

        _dummy.position.set(l.x, 3.18, l.z);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        polesIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(l.x + l.dx * (armLen * 0.5), 6.18, l.z + l.dz * (armLen * 0.5));
        _dummy.scale.set(l.dx !== 0 ? armLen : 0.12, 0.12, l.dz !== 0 ? armLen : 0.12);
        _dummy.updateMatrix();
        armsIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(l.x + l.dx * (armLen - 0.15), 6.08, l.z + l.dz * (armLen - 0.15));
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        bulbsIM.setMatrixAt(i, _dummy.matrix);
    }
    group.add(polesIM, armsIM, bulbsIM);
    if (lamps && !lamps.includes(a.sharedBulbMat)) lamps.push(a.sharedBulbMat);
}

export function buildVillasSlot(group, colliders, lamps, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    const wCount = a.wallMats.length;
    const footprints = [];

    const grass = new THREE.Mesh(a.unitPlane, a.grassMat);
    grass.scale.set(75, 75, 1);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(bx, 0.04, bz);
    group.add(grass);

    addVillaStreetLamps(group, lamps, bx, bz, a);

    // 4 מגרשי וילות יוקרה מרווחים ומסודרים בכל משבצת (פונים לכבישים ההיקפיים)
    const estates = [
        { ox: -16.5, oz: -16.5, facingZ: -1, w: 10.2, h: 3.8, d: 8.2 },
        { ox:  16.5, oz: -16.5, facingZ: -1, w: 10.6, h: 3.8, d: 8.4 },
        { ox: -16.5, oz:  16.5, facingZ:  1, w: 10.4, h: 3.8, d: 8.2 },
        { ox:  16.5, oz:  16.5, facingZ:  1, w: 10.0, h: 3.8, d: 8.0 }
    ];

    estates.forEach((est, eIdx) => {
        const hash = Math.abs(gx * 7 + gz * 13 + idx + eIdx * 5);
        addLuxuryVillaEstate(group, colliders, footprints, bx + est.ox, bz + est.oz, {
            w: est.w,
            h: est.h,
            d: est.d,
            facingZ: est.facingZ,
            wallMat: a.wallMats[(hash) % wCount],
            roofMat: a.roofMats[(hash + eIdx) % 4],
            isFlat: (hash % 3) === 0,
            rot90: (hash % 2) === 1,
            is2S: (hash % 2) === 0,
            hasPool: ((hash + eIdx) % 2) === 0
        }, a);
    });

    // שדרת עצים מגוונים (ברוש, אורן, אלון) בגינות החצרות ובמרכז המשבצת
    const treeSpots = [
        [-24, -22], [-8, -22], [8, -22], [24, -22],
        [-24,  22], [-8,  22], [8,  22], [24,  22],
        [-22,  -8], [22,  -8], [-22,  8], [22,  8]
    ];
    treeSpots.forEach(([tx, tz], i) => {
        addSafeVariedTree(group, bx + tx, bz + tz, (idx + i) % 3, footprints, a);
    });
}
