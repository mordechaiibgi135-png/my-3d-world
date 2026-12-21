import * as THREE from 'three';

let cachedVillaAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createVillaWallTex(baseHex, trimHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    // פס אבן תחתון
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 102, 128, 26);

    // 2 שורות חלונות גדולים וברורים
    for (let row = 0; row < 2; row++) {
        const y = 14 + row * 46;
        for (let col = 0; col < 3; col++) {
            const x = 12 + col * 38;
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(x - 2, y - 2, 28, 30);
            ctx.fillStyle = '#1e3a5f';
            ctx.fillRect(x, y, 24, 26);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(x + 2, y + 2, 9, 22);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}

function createRoofTileTex(baseHex, lineHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = lineHex;
    for (let y = 0; y < 128; y += 16) {
        ctx.fillRect(0, y + 13, 128, 3);
        for (let x = ((y / 16) % 2) * 8; x < 128; x += 16) {
            ctx.fillRect(x, y, 2, 13);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createGrassPadTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3f8838';
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = '#367830';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillRect(64, 64, 64, 64);

    ctx.strokeStyle = 'rgba(20, 60, 20, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 126, 126);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}
function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.24, 0.42, 3.0, 6));
    const crownGeo = markShared(new THREE.ConeGeometry(2.2, 6.5, 6));
    const oakGeo = markShared(new THREE.DodecahedronGeometry(2.2));
    const roofGeo = markShared(new THREE.ConeGeometry(0.75, 1, 4));

    const grassPadMat = markShared(new THREE.MeshLambertMaterial({ map: createGrassPadTex() }));
    const stonePathMat = markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
    const darkTrimMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const whiteTrimMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
    const woodDeckMat = markShared(new THREE.MeshLambertMaterial({ color: 0x9c6f44 }));
    const doorWoodMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3317 }));
    const poolWaterMat = markShared(new THREE.MeshLambertMaterial({ color: 0x0ea5e9 }));

    const wallMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#fdfbf7', '#cbd5e1') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#fef3c7', '#d6c7b2') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#e0f2fe', '#94a3b8') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#fce7f3', '#cbd5e1') }))
    ];

    const roofMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createRoofTileTex('#b91c1c', '#7f1d1d') })),
        markShared(new THREE.MeshLambertMaterial({ map: createRoofTileTex('#9a3412', '#5c1d09') })),
        markShared(new THREE.MeshLambertMaterial({ map: createRoofTileTex('#1e3a8a', '#172554') })),
        markShared(new THREE.MeshLambertMaterial({ map: createRoofTileTex('#334155', '#1e293b') }))
    ];

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x4e270a }));
    const pineMat = markShared(new THREE.MeshLambertMaterial({ color: 0x145a32, flatShading: true }));
    const oakMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1b5e20, flatShading: true }));

    cachedVillaAssets = {
        unitBox, unitPlane, cylGeo, trunkGeo, crownGeo, oakGeo, roofGeo,
        grassPadMat, stonePathMat, darkTrimMat, whiteTrimMat, woodDeckMat, doorWoodMat, poolWaterMat,
        wallMats, roofMats, trunkMat, pineMat, oakMat
    };
    return cachedVillaAssets;
}

function addVillaBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addVillaTree(group, x, z, isOak, a) {
    const t = new THREE.Mesh(a.trunkGeo, a.trunkMat);
    t.position.set(x, 1.4, z);
    const c = new THREE.Mesh(isOak ? a.oakGeo : a.crownGeo, isOak ? a.oakMat : a.pineMat);
    c.position.set(x, isOak ? 3.8 : 4.6, z);
    group.add(t, c);
}

function addSingleVilla(group, colliders, x, z, w, h, d, wallIdx, roofIdx, doorSideZ, a) {
    addVillaBox(group, colliders, a.unitBox, x, h * 0.5, z, w, h, d, a.wallMats[wallIdx]);

    // דלת כניסה + שביל מרוצף
    const doorZ = z + doorSideZ * (d * 0.5 + 0.1);
    addVillaBox(group, [], a.unitBox, x, 1.3, doorZ, 1.8, 2.6, 0.25, a.doorWoodMat, false);
    const path = new THREE.Mesh(a.unitPlane, a.stonePathMat);
    path.scale.set(2.4, 7.5, 1);
    path.rotation.x = -Math.PI / 2;
    path.position.set(x, 0.09, z + doorSideZ * (d * 0.5 + 3.75));
    group.add(path);

    if (roofIdx === -1) {
        // גג מודרני שטוח עם קרניז אפור בולט
        addVillaBox(group, [], a.unitBox, x, h + 0.25, z, w + 1.0, 0.5, d + 1.0, a.darkTrimMat, false);
    } else {
        // גג רעפים משופע
        const roof = new THREE.Mesh(a.roofGeo, a.roofMats[roofIdx]);
        roof.scale.set(w * 1.12, h * 0.58, d * 1.12);
        roof.position.set(x, h + h * 0.29, z);
        roof.rotation.y = Math.PI / 4;
        group.add(roof);
    }
}
export function buildVillasSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    const variant = (Math.abs(gx * 3 + gz * 5) + idx) % 5;

    // משטח דשא מטופח של המשבצת (64x64 בגובה 0.06, מתחת לכביש 0.16)
    const pad = new THREE.Mesh(a.unitPlane, a.grassPadMat);
    pad.scale.set(64, 64, 1);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(bx, 0.06, bz);
    group.add(pad);

    if (variant === 0) {
        // 1. 4 וילות קלאסיות מרווחות עם גגות רעפים
        [[-15, -14, -1], [15, -14, -1], [-15, 14, 1], [15, 14, 1]].forEach(([ox, oz, dir], i) => {
            addSingleVilla(group, colliders, bx + ox, bz + oz, 14.5, 5.4, 11.5, (idx + i) % 4, (idx + i) % 4, dir, a);
        });
        [[-25, 0], [0, 0], [25, 0]].forEach(([tx, tz], i) => addVillaTree(group, bx + tx, bz + tz, i % 2 === 0, a));

    } else if (variant === 1) {
        // 2. שתי אחוזות פאר דו-קומתיות + בריכת שחייה מרכזית גדולה
        [-16, 16].forEach((ox, i) => {
            addSingleVilla(group, colliders, bx + ox, bz - 14, 18, 5.4, 13, (idx + i) % 4, (idx + i) % 4, 1, a);
            addVillaBox(group, colliders, a.unitBox, bx + ox, 7.2, bz - 15, 12, 3.6, 9.5, a.wallMats[(idx + i + 1) % 4]);
            const topRoof = new THREE.Mesh(a.roofGeo, a.roofMats[(idx + i) % 4]);
            topRoof.scale.set(13.5, 2.8, 11.0);
            topRoof.position.set(bx + ox, 10.4, bz - 15);
            topRoof.rotation.y = Math.PI / 4;
            group.add(topRoof);
        });

        // מתחם בריכת שחייה במרכז-דרום
        addVillaBox(group, [], a.unitBox, bx, 0.14, bz + 12, 26, 0.16, 16, a.woodDeckMat, false);
        addVillaBox(group, [], a.unitBox, bx, 0.24, bz + 12, 19, 0.16, 10.5, a.whiteTrimMat, false);
        addVillaBox(group, [], a.unitBox, bx, 0.28, bz + 12, 17.5, 0.12, 9.0, a.poolWaterMat, false);
        [[-21, 12], [21, 12]].forEach(([tx, tz]) => addVillaTree(group, bx + tx, bz + tz, true, a));

    } else if (variant === 2) {
        // 3. שכונת וילות מודרניות (גג שטוח וקרניז אפור)
        [[-15, -14, -1], [15, -14, -1], [-15, 14, 1], [15, 14, 1]].forEach(([ox, oz, dir], i) => {
            addSingleVilla(group, colliders, bx + ox, bz + oz, 15, 5.2, 12, (idx + i) % 4, -1, dir, a);
            addVillaBox(group, colliders, a.unitBox, bx + ox - 2, 6.8, bz + oz, 9.5, 3.2, 8.5, a.whiteTrimMat);
            addVillaBox(group, [], a.unitBox, bx + ox - 2, 8.55, bz + oz, 10.4, 0.4, 9.4, a.darkTrimMat, false);
        });
        [[0, -14], [0, 14]].forEach(([tx, tz]) => addVillaTree(group, bx + tx, bz + tz, false, a));

    } else if (variant === 3) {
        // 4. כיכר שכונתית מרוצפת עם מזרקה + 2 וילות אחוריות
        const plaza = new THREE.Mesh(a.unitPlane, a.stonePathMat);
        plaza.scale.set(28, 22, 1); plaza.rotation.x = -Math.PI / 2; plaza.position.set(bx, 0.09, bz + 13);
        const fountainRim = new THREE.Mesh(a.cylGeo, a.whiteTrimMat);
        fountainRim.scale.set(5.2, 0.8, 5.2); fountainRim.position.set(bx, 0.4, bz + 13);
        const fountainWater = new THREE.Mesh(a.cylGeo, a.poolWaterMat);
        fountainWater.scale.set(4.5, 0.85, 4.5); fountainWater.position.set(bx, 0.42, bz + 13);
        const fountainCenter = new THREE.Mesh(a.cylGeo, a.darkTrimMat);
        fountainCenter.scale.set(0.9, 2.0, 0.9); fountainCenter.position.set(bx, 1.0, bz + 13);
        group.add(plaza, fountainRim, fountainWater, fountainCenter);

        [-15, 15].forEach((ox, i) => {
            addSingleVilla(group, colliders, bx + ox, bz - 14, 16, 5.6, 12, (idx + i) % 4, (idx + i + 1) % 4, 1, a);
        });
        [[-20, 13], [20, 13], [-24, -4], [24, -4]].forEach(([tx, tz], i) => addVillaTree(group, bx + tx, bz + tz, i % 2 === 0, a));

    } else {
        // 5. וילה מרכזית רחבה + 2 וילות צדדיות
        addSingleVilla(group, colliders, bx, bz - 14, 24, 5.8, 13, idx % 4, idx % 4, 1, a);
        addSingleVilla(group, colliders, bx - 15, bz + 14, 14, 5.0, 11, (idx + 1) % 4, (idx + 2) % 4, -1, a);
        addSingleVilla(group, colliders, bx + 15, bz + 14, 14, 5.0, 11, (idx + 2) % 4, (idx + 3) % 4, -1, a);
        [[-22, -14], [22, -14], [0, 14]].forEach(([tx, tz], i) => addVillaTree(group, bx + tx, bz + tz, i === 2, a));
    }
}
