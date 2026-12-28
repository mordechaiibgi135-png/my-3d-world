import * as THREE from 'three';

let cachedMallAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function addPart(parent, geo, mat, x, y, z, w, h, d) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
}

function createCurtainWallTex(baseHex, glassStart, glassMid, glassEnd, frameHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, glassStart);
    grad.addColorStop(0.5, glassMid);
    grad.addColorStop(1, glassEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // השתקפות זכוכית אלכסונית עדינה
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(115, 0);
    ctx.lineTo(55, 256);
    ctx.lineTo(0, 256);
    ctx.closePath();
    ctx.fill();

    // רשת אלומיניום מדויקת
    ctx.fillStyle = frameHex;
    for (let x = 0; x <= 256; x += 32) {
        ctx.fillRect(x, 0, 3, 256);
    }
    for (let y = 0; y <= 256; y += 64) {
        ctx.fillRect(0, y, 256, 4);
    }

    // פס הפרדה אדריכלי
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 124, 256, 8);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function getMallAssets() {
    if (cachedMallAssets) return cachedMallAssets;

    const glassTex = createCurtainWallTex('#0f172a', '#2c4966', '#4d7396', '#1e3348', '#0f172a');
    const skylightTex = createCurtainWallTex('#1e293b', '#648cb0', '#9ec0dc', '#456a8a', '#334155');

    cachedMallAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        glassWallMat: markShared(new THREE.MeshStandardMaterial({
            map: glassTex,
            roughness: 0.22,
            metalness: 0.65
        })),
        skylightMat: markShared(new THREE.MeshStandardMaterial({
            map: skylightTex,
            roughness: 0.15,
            metalness: 0.75
        })),
        steelDarkMat: markShared(new THREE.MeshStandardMaterial({
            color: 0x111827,
            roughness: 0.4,
            metalness: 0.7
        })),
        steelLightMat: markShared(new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            roughness: 0.35,
            metalness: 0.55
        })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({
            color: 0xcbd5e1,
            roughness: 0.85
        })),
        grassMat: markShared(new THREE.MeshStandardMaterial({
            color: 0x3f8f47,
            roughness: 0.9
        })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x3f3a36 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };

    return cachedMallAssets;
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getMallAssets();

    // רחבה נקייה ומרווחת
    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(63, 63, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.12, bz);
    group.add(plaza);

    // סיבוב קל עקבי לפי מיקום הסלוט לגיוון אורבני
    const mallGroup = new THREE.Group();
    mallGroup.position.set(bx, 0, bz);
    const rotSteps = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
    const rotY = rotSteps[Math.abs(gx + gz + idx) % rotSteps.length];
    mallGroup.rotation.y = rotY;
    group.add(mallGroup);

    // 1. בסיס קניון רחב ומדויק
    const baseW = 42, baseH = 9.5, baseD = 34;
    addPart(mallGroup, a.unitBox, a.glassWallMat, 0, baseH * 0.5, 0, baseW, baseH, baseD);
    addPart(mallGroup, a.unitBox, a.steelLightMat, 0, baseH + 0.35, 0, baseW + 1.2, 0.7, baseD + 1.2);

    // 2. אגף עליון מדורג (קיר מסך)
    const upperW = 30, upperH = 6.2, upperD = 22;
    addPart(mallGroup, a.unitBox, a.glassWallMat, 0, baseH + 0.7 + upperH * 0.5, -1.5, upperW, upperH, upperD);
    addPart(mallGroup, a.unitBox, a.steelDarkMat, 0, baseH + 0.7 + upperH + 0.35, -1.5, upperW + 0.8, 0.7, upperD + 0.8);

    // 3. סקיילייט זכוכית מרכזי על הגג
    addPart(mallGroup, a.unitBox, a.skylightMat, 0, baseH + 0.7 + upperH + 1.35, -1.5, 14, 1.3, 10);

    // 4. חופת כניסה מפלדה וזכוכית בחזית
    addPart(mallGroup, a.unitBox, a.steelDarkMat, 0, 5.2, baseD * 0.5 + 3.2, 16, 0.65, 6.8);
    addPart(mallGroup, a.unitBox, a.steelLightMat, -7.2, 2.6, baseD * 0.5 + 5.6, 0.7, 5.2, 0.7);
    addPart(mallGroup, a.unitBox, a.steelLightMat,  7.2, 2.6, baseD * 0.5 + 5.6, 0.7, 5.2, 0.7);

    // 5. פסי עמודי פלדה אנכיים בפינות
    const cornerOffsets = [
        [-baseW * 0.5, -baseD * 0.5],
        [ baseW * 0.5, -baseD * 0.5],
        [-baseW * 0.5,  baseD * 0.5],
        [ baseW * 0.5,  baseD * 0.5]
    ];
    cornerOffsets.forEach(([cx, cz]) => {
        addPart(mallGroup, a.unitBox, a.steelDarkMat, cx, baseH * 0.5, cz, 1.1, baseH + 0.4, 1.1);
    });

    // קוליידר למבנה המרכזי
    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    const maxH = baseH + 0.7 + upperH + 2.0;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(bx, maxH * 0.5, bz),
        new THREE.Vector3(swap ? baseD + 6 : baseW + 2, maxH, swap ? baseW + 2 : baseD + 6)
    ));

    // 4 עצים בקצוות הסלוט לשמירה על חיבור לרחובות
    const treeCoords = [[0, -28], [0, 28], [-28, 0], [28, 0]];
    treeCoords.forEach(([lx, lz]) => {
        const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
        trunk.position.set(bx + lx, 1.2, bz + lz);
        const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
        crown.position.set(bx + lx, 3.2, bz + lz);
        group.add(trunk, crown);
    });
}
