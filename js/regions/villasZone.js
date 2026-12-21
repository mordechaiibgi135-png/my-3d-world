import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createLawnTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#4d8b31';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 32) {
        ctx.fillStyle = (y / 32) % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(0, y, size, 32);
    }

    for (let i = 0; i < 1800; i++) {
        const x = (i * 137) % size;
        const y = (i * 251) % size;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(132, 204, 22, 0.25)' : 'rgba(20, 83, 45, 0.25)';
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createVillaWallTex(plasterHex, stoneHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = plasterHex;
    ctx.fillRect(0, 0, 256, 128);

    // חיפוי אבן בחלק התחתון של הקיר
    ctx.fillStyle = stoneHex;
    ctx.fillRect(0, 96, 256, 32);
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1.5;
    for (let y = 96; y < 128; y += 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }

    const drawWindow = (wx, wy, ww, wh) => {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.fillRect(wx + 2, wy + 2, ww * 0.45, wh - 4);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
        ctx.fillRect(wx, wy + wh * 0.5 - 1, ww, 2);
    };

    drawWindow(26, 26, 48, 44);
    drawWindow(182, 26, 48, 44);

    // דלת כניסה מעץ עם מסגרת אבן
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(104, 42, 48, 86);
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(108, 46, 40, 82);
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(141, 88, 2.5, 0, Math.PI * 2); ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createTileRoofTex(baseHex, darkHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    for (let y = 0; y < 128; y += 16) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + 13, 128, 3);
        for (let x = (y / 16) % 2 * 8; x < 128; x += 16) {
            ctx.fillRect(x, y, 2, 14);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createPoolWaterTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
        const cx = (i * 47) % 128;
        const cy = (i * 73) % 128;
        ctx.beginPath(); ctx.arc(cx, cy, 12 + (i % 4) * 5, 0, Math.PI * 2); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 10));
    const sphereGeo = markShared(new THREE.SphereGeometry(1, 8, 8));
    const pyramidRoofGeo = markShared(new THREE.ConeGeometry(0.76, 1, 4));

    const lawnMat = markShared(new THREE.MeshLambertMaterial({ map: createLawnTex() }));
    const poolMat = markShared(new THREE.MeshLambertMaterial({ map: createPoolWaterTex() }));

    const wallMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#fdfbf7', '#d6c7b2') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#fef3c7', '#c7b299') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#f1f5f9', '#94a3b8') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#fce7f3', '#d6c7b2') }))
    ];

    const roofMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createTileRoofTex('#b91c1c', '#7f1d1d') })),
        markShared(new THREE.MeshLambertMaterial({ map: createTileRoofTex('#9a3412', '#5c1d09') })),
        markShared(new THREE.MeshLambertMaterial({ map: createTileRoofTex('#334155', '#1e293b') }))
    ];

    const stoneWallMat = markShared(new THREE.MeshLambertMaterial({ color: 0xe2d9c8 }));
    const darkStoneMat = markShared(new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
    const woodDeckMat = markShared(new THREE.MeshLambertMaterial({ color: 0xa47148 }));
    const darkWoodMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3317 }));
    const whiteTrimMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
    const hedgeMat = markShared(new THREE.MeshLambertMaterial({ color: 0x15803d, flatShading: true }));
    const foliageMat = markShared(new THREE.MeshLambertMaterial({ color: 0x22c55e, flatShading: true }));
    const glassRailMat = markShared(new THREE.MeshLambertMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55 }));

    cachedVillaAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, pyramidRoofGeo,
        lawnMat, poolMat, wallMats, roofMats,
        stoneWallMat, darkStoneMat, woodDeckMat, darkWoodMat, whiteTrimMat, hedgeMat, foliageMat, glassRailMat
    };
    return cachedVillaAssets;
}

function addBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) {
        colliders.push(new THREE.Box3(
            new THREE.Vector3(x - w * 0.5, y - h * 0.5, z - d * 0.5),
            new THREE.Vector3(x + w * 0.5, y + h * 0.5, z + d * 0.5)
        ));
    }
}

function addGardenTree(group, x, z, scale, a) {
    const trunk = new THREE.Mesh(a.cylGeo, a.darkWoodMat);
    trunk.scale.set(0.24 * scale, 2.4 * scale, 0.24 * scale);
    trunk.position.set(x, 1.2 * scale, z);
    const crown = new THREE.Mesh(a.sphereGeo, a.foliageMat);
    crown.scale.set(1.85 * scale, 1.65 * scale, 1.85 * scale);
    crown.position.set(x, 3.0 * scale, z);
    group.add(trunk, crown);
}

// וילה קלאסית עם חצר מגודרת, שביל גישה, מרפסת ופרגולה
function addClassicVillaPlot(group, colliders, cx, cz, rotY, wallIdx, roofIdx, a) {
    const pg = new THREE.Group();
    pg.position.set(cx, 0, cz);
    pg.rotation.y = rotY;

    // חומת אבן נמוכה + גדר חיה מסביב למגרש (26x26 מטר) עם פתח כניסה בחזית (+Z)
    addBox(pg, [], a.unitBox, 0, 0.45, -12.5, 25.5, 0.9, 0.5, a.stoneWallMat, false);
    addBox(pg, [], a.unitBox, -12.5, 0.45, 0, 0.5, 0.9, 25.5, a.stoneWallMat, false);
    addBox(pg, [], a.unitBox, 12.5, 0.45, 0, 0.5, 0.9, 25.5, a.stoneWallMat, false);
    addBox(pg, [], a.unitBox, -7.2, 0.45, 12.5, 11.0, 0.9, 0.5, a.stoneWallMat, false);
    addBox(pg, [], a.unitBox, 7.2, 0.45, 12.5, 11.0, 0.9, 0.5, a.stoneWallMat, false);

    // גדר חיה מעל החומה
    addBox(pg, [], a.unitBox, 0, 1.15, -12.5, 25.0, 0.65, 0.55, a.hedgeMat, false);
    addBox(pg, [], a.unitBox, -12.5, 1.15, 0, 0.55, 0.65, 25.0, a.hedgeMat, false);
    addBox(pg, [], a.unitBox, 12.5, 1.15, 0, 0.55, 0.65, 25.0, a.hedgeMat, false);

    // שביל ריצוף אבן מהשער לדלת הכניסה
    addBox(pg, [], a.unitBox, 0, 0.08, 7.8, 2.8, 0.08, 9.2, a.darkStoneMat, false);

    // מבנה הווילה הראשי
    const w = 11.5, h = 4.6, d = 9.5;
    addBox(pg, [], a.unitBox, -1.0, h * 0.5, -2.0, w, h, d, a.wallMats[wallIdx], false);

    // גג רעפים משופע
    const roof = new THREE.Mesh(a.pyramidRoofGeo, a.roofMats[roofIdx]);
    roof.scale.set(w * 1.14, 2.5, d * 1.14);
    roof.position.set(-1.0, h + 1.25, -2.0);
    roof.rotation.y = Math.PI * 0.25;
    pg.add(roof);

    // פרגולת עץ מעל מרפסת צדדית
    addBox(pg, [], a.unitBox, 7.2, 0.14, -2.0, 4.6, 0.24, 7.2, a.woodDeckMat, false);
    [[9.1, -5.2], [9.1, 1.2]].forEach(([px, pz]) => {
        addBox(pg, [], a.unitBox, px, 1.7, pz, 0.28, 3.2, 0.28, a.darkWoodMat, false);
    });
    for (let bz = -5.2; bz <= 1.2; bz += 1.25) {
        addBox(pg, [], a.unitBox, 7.1, 3.35, bz, 4.8, 0.16, 0.2, a.darkWoodMat, false);
    }

    addGardenTree(pg, -8.8, 7.5, 0.9, a);
    addGardenTree(pg, 8.8, 7.8, 0.8, a);

    group.add(pg);
    colliders.push(new THREE.Box3(
        new THREE.Vector3(cx - 6.8, 0, cz - 6.8),
        new THREE.Vector3(cx + 6.8, h, cz + 6.8)
    ));
}

// אחוזת פאר עם בריכת שחייה, דק עץ וחנייה מקורה
function addLuxuryPoolEstate(group, colliders, bx, bz, wallIdx, roofIdx, a) {
    // וילה דו-קומתית מרווחת בצד הצפוני של המשבצת
    addBox(group, colliders, a.unitBox, bx - 4, 2.3, bz - 13, 16, 4.6, 11, a.wallMats[wallIdx]);
    addBox(group, colliders, a.unitBox, bx - 4, 6.2, bz - 13, 12, 3.2, 8.5, a.wallMats[(wallIdx + 1) % 4]);

    const roof = new THREE.Mesh(a.pyramidRoofGeo, a.roofMats[roofIdx]);
    roof.scale.set(14.5, 2.6, 11.0);
    roof.position.set(bx - 4, 9.1, bz - 13);
    roof.rotation.y = Math.PI * 0.25;
    group.add(roof);

    // חנייה מקורה (Carport) בצד
    addBox(group, colliders, a.unitBox, bx + 11, 0.1, bz - 12, 7.5, 0.12, 9.5, a.darkStoneMat, false);
    addBox(group, colliders, a.unitBox, bx + 11, 3.4, bz - 12, 7.8, 0.28, 9.8, a.whiteTrimMat, false);
    [[7.6, -16.4], [14.4, -16.4], [7.6, -7.6], [14.4, -7.6]].forEach(([px, pz]) => {
        addBox(group, colliders, a.unitBox, bx + px, 1.7, bz + pz, 0.32, 3.4, 0.32, a.whiteTrimMat);
    });

    // מתחם בריכת שחייה עם דק עץ, שפת בריכה ומים כחולים
    addBox(group, [], a.unitBox, bx, 0.12, bz + 9, 24, 0.2, 16, a.woodDeckMat, false);
    addBox(group, [], a.unitBox, bx, 0.24, bz + 9, 15.6, 0.16, 9.6, a.whiteTrimMat, false);
    addBox(group, [], a.unitBox, bx, 0.28, bz + 9, 14.2, 0.12, 8.2, a.poolMat, false);

    // 2 מיטות שיזוף ליד הבריכה
    [-4.0, 4.0].forEach(ox => {
        addBox(group, [], a.unitBox, bx + ox, 0.35, bz + 15.2, 1.2, 0.26, 2.4, a.whiteTrimMat, false);
    });

    addGardenTree(group, bx - 18, bz + 12, 1.1, a);
    addGardenTree(group, bx + 18, bz + 12, 1.0, a);
}
// וילה מודרנית עם גג שטוח ומרפסות זכוכית
function addModernVillaPlot(group, colliders, cx, cz, rotY, wallIdx, a) {
    const mg = new THREE.Group();
    mg.position.set(cx, 0, cz);
    mg.rotation.y = rotY;

    addBox(mg, [], a.unitBox, 0, 0.1, 8.0, 3.0, 0.08, 9.0, a.darkStoneMat, false);
    addBox(mg, [], a.unitBox, 0, 2.2, -1.5, 12.5, 4.4, 9.5, a.wallMats[wallIdx], false);
    addBox(mg, [], a.unitBox, -1.5, 5.8, -2.5, 9.0, 3.0, 7.0, a.whiteTrimMat, false);

    // קרניז גג מודרני בולט
    addBox(mg, [], a.unitBox, -1.5, 7.45, -2.5, 10.2, 0.32, 8.2, a.darkStoneMat, false);

    // מרפסת קומה שנייה עם מעקה זכוכית
    addBox(mg, [], a.unitBox, 0, 4.5, 1.8, 12.8, 0.24, 3.4, a.woodDeckMat, false);
    addBox(mg, [], a.unitBox, 0, 5.1, 3.4, 12.6, 0.95, 0.12, a.glassRailMat, false);

    addGardenTree(mg, 8.5, 6.5, 0.95, a);
    addGardenTree(mg, -8.5, -6.5, 0.85, a);

    group.add(mg);
    colliders.push(new THREE.Box3(
        new THREE.Vector3(cx - 6.5, 0, cz - 6.5),
        new THREE.Vector3(cx + 6.5, 7.4, cz + 6.5)
    ));
}

// כיכר קהילתית ירוקה עם מזרקה מרכזית וספסלים + 2 וילות
function addCommunityPlazaSlot(group, colliders, bx, bz, idx, a) {
    // רחבת אבן מרכזית + מזרקה עגולה
    addBox(group, [], a.unitBox, bx, 0.08, bz + 10, 24, 0.1, 20, a.darkStoneMat, false);

    const rim = new THREE.Mesh(a.cylGeo, a.whiteTrimMat);
    rim.scale.set(4.5, 0.75, 4.5); rim.position.set(bx, 0.38, bz + 10);
    const water = new THREE.Mesh(a.cylGeo, a.poolMat);
    water.scale.set(4.0, 0.78, 4.0); water.position.set(bx, 0.4, bz + 10);
    const spout = new THREE.Mesh(a.cylGeo, a.stoneWallMat);
    spout.scale.set(0.8, 1.8, 0.8); spout.position.set(bx, 0.9, bz + 10);
    group.add(rim, water, spout);

    // ספסלים מסביב למזרקה
    [[-7.5, 10], [7.5, 10]].forEach(([ox, oz]) => {
        addBox(group, [], a.unitBox, bx + ox, 0.45, bz + oz, 1.1, 0.45, 3.2, a.woodDeckMat, false);
    });

    addClassicVillaPlot(group, colliders, bx - 15, bz - 14, 0, idx % 4, idx % 3, a);
    addClassicVillaPlot(group, colliders, bx + 15, bz - 14, 0, (idx + 1) % 4, (idx + 1) % 3, a);
    addGardenTree(group, bx - 17, bz + 16, 1.05, a);
    addGardenTree(group, bx + 17, bz + 16, 1.05, a);
}

export function buildVillasSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    const variant = Math.abs(gx + gz * 2 + 12) % 5;

    const lawn = new THREE.Mesh(a.unitPlane, a.lawnMat);
    lawn.scale.set(66, 66, 1);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(bx, 0.06, bz);
    group.add(lawn);

    if (variant === 0) {
        addClassicVillaPlot(group, colliders, bx - 15, bz - 15, 0, idx % 4, 0, a);
        addClassicVillaPlot(group, colliders, bx + 15, bz - 15, 0, (idx + 1) % 4, 1, a);
        addClassicVillaPlot(group, colliders, bx - 15, bz + 15, Math.PI, (idx + 2) % 4, 2, a);
        addClassicVillaPlot(group, colliders, bx + 15, bz + 15, Math.PI, (idx + 3) % 4, 0, a);
    } else if (variant === 1) {
        addLuxuryPoolEstate(group, colliders, bx, bz, idx % 4, idx % 3, a);
    } else if (variant === 2) {
        addModernVillaPlot(group, colliders, bx - 15, bz - 15, 0, 2, a);
        addModernVillaPlot(group, colliders, bx + 15, bz - 15, 0, 0, a);
        addModernVillaPlot(group, colliders, bx - 15, bz + 15, Math.PI, 1, a);
        addModernVillaPlot(group, colliders, bx + 15, bz + 15, Math.PI, 2, a);
    } else if (variant === 3) {
        addCommunityPlazaSlot(group, colliders, bx, bz, idx, a);
    } else {
        addClassicVillaPlot(group, colliders, bx - 15, bz - 15, 0, 1, 0, a);
        addModernVillaPlot(group, colliders, bx + 15, bz - 15, 0, 2, a);
        addModernVillaPlot(group, colliders, bx - 15, bz + 15, Math.PI, 0, a);
        addClassicVillaPlot(group, colliders, bx + 15, bz + 15, Math.PI, 3, 1, a);
    }
}
