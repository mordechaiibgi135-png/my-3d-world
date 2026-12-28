import * as THREE from 'three';

let cachedStallAssets = null;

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

function createStripedCanopyTex(colorA, colorB) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = colorB;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = colorA;
    for (let x = 0; x < 256; x += 32) {
        ctx.fillRect(x, 0, 16, 256);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
}

function getStallAssets() {
    if (cachedStallAssets) return cachedStallAssets;

    const canopyThemes = [
        { canopy: createStripedCanopyTex('#dc2626', '#fef2f2'), goods: 0xf97316 }, // אדום-לבן + סחורה כתומה
        { canopy: createStripedCanopyTex('#2563eb', '#eff6ff'), goods: 0xfacc15 }, // כחול-לבן + סחורה צהובה
        { canopy: createStripedCanopyTex('#16a34a', '#f0fdf4'), goods: 0xef4444 }, // ירוק-לבן + סחורה אדומה
        { canopy: createStripedCanopyTex('#d97706', '#fffbeb'), goods: 0x22c55e }, // כתום-שמנת + סחורה ירוקה
        { canopy: createStripedCanopyTex('#7c3aed', '#f5f3ff'), goods: 0x38bdf8 }, // סגול-לבן + סחורה תכולה
        { canopy: createStripedCanopyTex('#0d9488', '#f0fdfa'), goods: 0xf43f5e }  // טורקיז-לבן + סחורה ורודה
    ];

    const stallThemes = canopyThemes.map(t => ({
        canopyMat: markShared(new THREE.MeshStandardMaterial({
            map: t.canopy,
            roughness: 0.75,
            metalness: 0.05
        })),
        goodsMat: markShared(new THREE.MeshLambertMaterial({ color: t.goods }))
    }));

    cachedStallAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        stallThemes,
        woodMat: markShared(new THREE.MeshStandardMaterial({ color: 0x855834, roughness: 0.85 })),
        woodDarkMat: markShared(new THREE.MeshStandardMaterial({ color: 0x54361d, roughness: 0.9 })),
        poleMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 })),
        pavingMat: markShared(new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.88 })),
        walkwayMat: markShared(new THREE.MeshStandardMaterial({ color: 0xb8b2a8, roughness: 0.85 })),
        grassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x3f3a36 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };

    return cachedStallAssets;
}

function addMarketStall(group, colliders, x, z, rotY, theme, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    const w = 6.4, d = 3.6;

    // 1. דלפק עץ עם מסגרת כהה
    addPart(sg, a.unitBox, a.woodMat, 0, 0.55, 0, w, 1.1, d);
    addPart(sg, a.unitBox, a.woodDarkMat, 0, 1.15, 0, w + 0.25, 0.14, d + 0.25);

    // 2. ארגזי סחורה צבעוניים על הדלפק
    [-1.9, 0, 1.9].forEach(ox => {
        addPart(sg, a.unitBox, a.goodsMat, ox, 1.42, 0.15, 1.45, 0.42, 1.9);
    });

    // 3. ארבעה עמודי ברזל דקים בפינות
    const px = w * 0.5 - 0.15;
    const pz = d * 0.5 - 0.15;
    [[-px, -pz, 3.6], [px, -pz, 3.6], [-px, pz, 3.1], [px, pz, 3.1]].forEach(([cx, cz, ch]) => {
        addPart(sg, a.unitBox, a.poleMat, cx, ch * 0.5, cz, 0.14, ch, 0.14);
    });

    // 4. גגון בד מפוספס משופע קדימה
    const canopy = addPart(sg, a.unitBox, theme.canopyMat, 0, 3.4, 0.1, w + 0.9, 0.18, d + 1.1);
    canopy.rotation.x = 0.13;

    // קוליידר לדלפק הדוכן
    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, 0.7, z),
        new THREE.Vector3(swap ? d : w, 1.4, swap ? w : d)
    ));
}

function addStallQuarter(group, colliders, qx, qz, rotY, seed, a) {
    const qg = new THREE.Group();
    qg.position.set(qx, 0, qz);
    qg.rotation.y = rotY;
    group.add(qg);

    // משטח מרוצף נקי לכל רבע
    const subPad = new THREE.Mesh(a.unitPlane, a.walkwayMat);
    subPad.scale.set(22, 22, 1);
    subPad.rotation.x = -Math.PI / 2;
    subPad.position.set(0, 0.15, 0);
    qg.add(subPad);

    // 3 דוכנים ברבע (מסודרים בצורת ר' פתוחה כלפי פנים הכיכר)
    const localStalls = [
        { ox: -4.2, oz: -5.5, r: 0 },
        { ox:  4.2, oz: -5.5, r: 0 },
        { ox: -5.5, oz:  3.2, r: Math.PI * 0.5 }
    ];

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);

    localStalls.forEach((st, i) => {
        const theme = a.stallThemes[(seed + i) % a.stallThemes.length];
        const worldX = qx + st.ox * cos + st.oz * sin;
        const worldZ = qz - st.ox * sin + st.oz * cos;
        addMarketStall(group, colliders, worldX, worldZ, rotY + st.r, theme, a);
    });
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getStallAssets();

    // רחבה ראשית בהירה
    const plaza = new THREE.Mesh(a.unitPlane, a.pavingMat);
    plaza.scale.set(63, 63, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.12, bz);
    group.add(plaza);

    // ערוגת דשא עגולה/מרובעת קטנה במרכז הצומת
    const centralLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
    centralLawn.scale.set(9, 9, 1);
    centralLawn.rotation.x = -Math.PI / 2;
    centralLawn.position.set(bx, 0.18, bz);
    group.add(centralLawn);

    // חלוקה ל-4 רבעים של דוכנים הפונים אל המרכז
    const quarters = [
        { ox: -17.5, oz: -17.5, rotY: 0 },
        { ox:  17.5, oz: -17.5, rotY: 0 },
        { ox: -17.5, oz:  17.5, rotY: Math.PI },
        { ox:  17.5, oz:  17.5, rotY: Math.PI }
    ];

    quarters.forEach((q, qIdx) => {
        const seed = Math.abs(gx * 5 + gz * 7 + idx * 3 + qIdx * 2);
        addStallQuarter(group, colliders, bx + q.ox, bz + q.oz, q.rotY, seed, a);
    });

    // 4 עצים בשולי הצומת לשמירה על חיבור טבעי לרחובות
    const treeCoords = [[0, -25], [0, 25], [-25, 0], [25, 0]];
    treeCoords.forEach(([lx, lz]) => {
        const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
        trunk.position.set(bx + lx, 1.2, bz + lz);
        const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
        crown.position.set(bx + lx, 3.2, bz + lz);
        group.add(trunk, crown);
    });
}
