import * as THREE from 'three';

let cachedShopAssets = null;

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

function createSeamlessPavingTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#c8c0b4';
    ctx.fillRect(0, 0, size, size);

    const step = 32;
    for (let y = 0; y < size; y += step) {
        const shift = ((y / step) % 2) * (step * 0.5);
        for (let x = -step; x < size + step; x += step) {
            ctx.fillStyle = ((x + y) % 64 === 0) ? 'rgba(255,255,255,0.06)' : 'rgba(60,52,44,0.05)';
            ctx.fillRect(x + shift + 1, y + 1, step - 2, step - 2);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(15, 15);
    tex.anisotropy = 8;
    return tex;
}

function createSignTex(label, bgHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 108);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 66);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const accents = [
        { label: 'BOUTIQUE', hex: 0x8b3a3a, css: '#8b3a3a' }, // בורדו מאופק
        { label: 'CAFE & DELI', hex: 0x2c5282, css: '#2c5282' }, // כחול-אפרפר
        { label: 'MARKET', hex: 0x2f684e, css: '#2f684e' }, // ירוק-זית
        { label: 'GALLERY', hex: 0x9c6628, css: '#9c6628' }  // אוקר-חם
    ];

    const accentThemes = accents.map(ac => ({
        awningMat: markShared(new THREE.MeshStandardMaterial({ color: ac.hex, roughness: 0.72 })),
        signFaceMat: markShared(new THREE.MeshLambertMaterial({ map: createSignTex(ac.label, ac.css) })),
        signEdgeMat: markShared(new THREE.MeshLambertMaterial({ color: ac.hex }))
    }));

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.22, 1.8, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.25, 1)),

        basePavingMat: markShared(new THREE.MeshStandardMaterial({ map: createSeamlessPavingTex(), roughness: 0.88 })),
        promenadeMat: markShared(new THREE.MeshStandardMaterial({ color: 0xdfd8ce, roughness: 0.82 })),
        creamWallMat: markShared(new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.75 })),
        sandWallMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe7dec8, roughness: 0.78 })),
        darkFrameMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.45 })),
        roofMat: markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })),
        glassMat: markShared(new THREE.MeshStandardMaterial({
            color: 0x3b6080, emissive: 0x1e3a5f, emissiveIntensity: 0.18, roughness: 0.18, metalness: 0.65
        })),
        doorMat: markShared(new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.2, metalness: 0.5 })),
        foliageMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true })),
        trunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x4a3728 })),
        accentThemes
    };

    return cachedShopAssets;
}

function addStoreQuadrantBuilding(group, colliders, x, z, rotY, variant, wallMat, accent, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    // 4 וריאציות באותה שפה אדריכלית: מבנה עוגן גבוה (0) + 3 מבני חנויות גדולים (1-3)
    const specs = [
        { w: 22.0, h: 7.4, d: 15.5, isAnchor: true },
        { w: 19.5, h: 6.4, d: 14.5, isAnchor: false },
        { w: 21.0, h: 6.8, d: 14.0, isAnchor: false },
        { w: 18.0, h: 6.2, d: 14.5, isAnchor: false }
    ][variant % 4];

    const { w, h, d, isAnchor } = specs;
    const fz = d * 0.5;
    let totalH = h + 0.5;

    // גוף המבנה הראשי בגוון שמנת/אבן אחיד וכותרת גג כהה
    addPart(sg, a.unitBox, wallMat, 0, h * 0.5, 0, w, h, d);
    addPart(sg, a.unitBox, a.darkFrameMat, 0, h + 0.25, 0, w + 0.5, 0.5, d + 0.5);
    addPart(sg, a.unitBox, a.roofMat, 0, h + 0.52, 0, w - 0.4, 0.12, d - 0.4);

    // קומה שנייה מדורגת למבנה העוגן (יוצרת מוקד גבוה שבולט מרחוק)
    if (isAnchor) {
        const h2 = 4.2, w2 = w * 0.65, d2 = d * 0.68;
        addPart(sg, a.unitBox, a.sandWallMat, 0, h + 0.5 + h2 * 0.5, -1.0, w2, h2, d2);
        addPart(sg, a.unitBox, a.darkFrameMat, 0, h + 0.5 + h2 + 0.22, -1.0, w2 + 0.5, 0.44, d2 + 0.5);
        addPart(sg, a.unitBox, a.glassMat, 0, h + 2.4, -1.0 + d2 * 0.5 + 0.04, w2 * 0.68, 2.1, 0.1);
        totalH = h + h2 + 0.94;
    }

    // ויטרינות זכוכית רחבות ודלת כניסה בחזית הפונה למדרחוב (+Z)
    const winW = (w - 6.5) * 0.5;
    const leftWinX = -w * 0.5 + 1.4 + winW * 0.5;
    addPart(sg, a.unitBox, a.darkFrameMat, leftWinX, 1.85, fz + 0.04, winW + 0.3, 2.7, 0.14);
    addPart(sg, a.unitBox, a.glassMat, leftWinX, 1.85, fz + 0.09, winW, 2.4, 0.08);

    const midWinX = leftWinX + winW + 0.9;
    addPart(sg, a.unitBox, a.darkFrameMat, midWinX, 1.85, fz + 0.04, winW + 0.3, 2.7, 0.14);
    addPart(sg, a.unitBox, a.glassMat, midWinX, 1.85, fz + 0.09, winW, 2.4, 0.08);

    // דלת כניסה ממוסגרת בצד החזית
    const doorX = w * 0.5 - 2.1;
    addPart(sg, a.unitBox, a.darkFrameMat, doorX, 1.65, fz + 0.04, 2.2, 3.3, 0.14);
    addPart(sg, a.unitBox, a.doorMat, doorX, 1.65, fz + 0.09, 1.9, 3.0, 0.08);
    addPart(sg, a.unitBox, a.darkFrameMat, doorX, 1.65, fz + 0.14, 0.1, 3.0, 0.05);

    // סוכך בולט בצבע הדגש מעל הוויטרינות + שלט חנות מעל החזית
    const awningW = w - 1.6;
    const awning = addPart(sg, a.unitBox, accent.awningMat, 0, 3.55, fz + 0.95, awningW, 0.16, 1.9);
    awning.rotation.x = 0.2;

    const signMats = [
        accent.signEdgeMat, accent.signEdgeMat,
        accent.signEdgeMat, accent.signEdgeMat,
        accent.signFaceMat, accent.signEdgeMat
    ];
    addPart(sg, a.unitBox, signMats, 0, h - 0.85, fz + 0.07, Math.min(w * 0.55, 9.6), 1.05, 0.14);

    // קוליידר מדויק למבנה
    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, totalH * 0.5, z),
        new THREE.Vector3(swap ? d : w, totalH, swap ? w : d)
    ));
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();

    // ריצוף מלא 75x75 ללא שום מסגרת סביב המשבצת, ליצירת רצף חלק בין משבצות סמוכות
    const basePlaza = new THREE.Mesh(a.unitPlane, a.basePavingMat);
    basePlaza.scale.set(75, 75, 1);
    basePlaza.rotation.x = -Math.PI / 2;
    basePlaza.position.set(bx, 0.06, bz);
    group.add(basePlaza);

    // שדרת מדרחוב מרכזית רציפה (רוחב 16 מ') שמחברת את החנויות והמשבצות הסמוכות
    const promenade = new THREE.Mesh(a.unitPlane, a.promenadeMat);
    promenade.scale.set(75, 16, 1);
    promenade.rotation.x = -Math.PI / 2;
    promenade.position.set(bx, 0.08, bz);
    group.add(promenade);

    // 4 מבנים גדולים (מבנה אחד בכל רבע), כולם פונים אל שדרת המדרחוב המרכזית
    const quadrants = [
        { ox: -17.5, oz: -18.5, rotY: 0 },
        { ox:  17.5, oz: -18.5, rotY: 0 },
        { ox: -17.5, oz:  18.5, rotY: Math.PI },
        { ox:  17.5, oz:  18.5, rotY: Math.PI }
    ];

    const baseSeed = Math.abs(gx * 3 + gz * 5 + idx);
    const anchorIdx = baseSeed % 4;

    quadrants.forEach((q, qIdx) => {
        const variant = (qIdx === anchorIdx) ? 0 : (1 + ((baseSeed + qIdx) % 3));
        const wallMat = ((qIdx + gx) % 2 === 0) ? a.creamWallMat : a.sandWallMat;
        const accent = a.accentThemes[(baseSeed + qIdx) % a.accentThemes.length];
        addStoreQuadrantBuilding(group, colliders, bx + q.ox, bz + q.oz, q.rotY, variant, wallMat, accent, a);
    });

    // אלמנטים קטנים בקבוצות מסודרות לאורך המדרחוב (ערוגות אבן ועצים)
    [-25, 0, 25].forEach(ox => {
        addPart(group, a.unitBox, a.darkFrameMat, bx + ox, 0.25, bz, 2.2, 0.35, 2.2);
        const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
        trunk.position.set(bx + ox, 1.3, bz);
        const crown = new THREE.Mesh(a.crownGeo, a.foliageMat);
        crown.position.set(bx + ox, 2.9, bz);
        group.add(trunk, crown);
    });
}
