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
