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

function createCobblePlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#8b857c';
    ctx.fillRect(0, 0, size, size);

    const rows = 8;
    const cols = 4;
    const rh = size / rows;
    const cw = size / cols;
    const stoneColors = ['#b5afa6', '#a8a298', '#c2bcb2', '#9e988e'];

    for (let r = 0; r < rows; r++) {
        const offsetX = (r % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
            const colorIdx = (r * 3 + col + 4) % stoneColors.length;
            ctx.fillStyle = stoneColors[colorIdx];
            ctx.fillRect(col * cw + offsetX + 2, r * rh + 2, cw - 4, rh - 4);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 9);
    tex.anisotropy = 8;
    return tex;
}

function createWoodCladdingTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#7c5334';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#583820';
    for (let x = 0; x < 256; x += 12) {
        ctx.fillRect(x, 0, 3, 256);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function createAwningTex(colorA, colorB) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = colorB;
    ctx.fillRect(0, 0, 256, 128);

    ctx.fillStyle = colorA;
    for (let x = 0; x < 256; x += 32) {
        ctx.fillRect(x, 0, 16, 128);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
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

    ctx.fillStyle = '#f8fafc';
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

    const stoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe4ddd0, roughness: 0.8 }));
    const concreteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xcbd2d9, roughness: 0.72 }));
    const woodWallMat = markShared(new THREE.MeshStandardMaterial({ map: createWoodCladdingTex(), roughness: 0.75 }));
    const warmSandMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.78 }));

    const configs = [
        { label: 'FOOD HALL',      bg: '#4a1d1d', stripe: '#d6ccc2', wall: woodWallMat },
        { label: 'ARTISAN MARKET', bg: '#1e3a5f', stripe: '#e2e8f0', wall: stoneMat },
        { label: 'FRESH DELI',     bg: '#274734', stripe: '#dce5dd', wall: warmSandMat },
        { label: 'DESIGN HOUSE',   bg: '#262b33', stripe: '#cbd5e1', wall: concreteMat },
        { label: 'ROASTERY',       bg: '#6b3a1e', stripe: '#ede0d4', wall: woodWallMat },
        { label: 'GALLERY',        bg: '#373052', stripe: '#e2e0eb', wall: stoneMat }
    ];

    const storeStyles = configs.map(t => ({
        wallMat: t.wall,
        awningMat: markShared(new THREE.MeshStandardMaterial({
            map: createAwningTex(t.bg, t.stripe),
            roughness: 0.78
        })),
        signFaceMat: markShared(new THREE.MeshLambertMaterial({ map: createSignTex(t.label, t.bg) })),
        signEdgeMat: markShared(new THREE.MeshLambertMaterial({ color: t.bg }))
    }));

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),

        storeStyles,
        darkSteelMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e252e, roughness: 0.45, metalness: 0.5 })),
        woodCounterMat: markShared(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.65 })),
        glassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x4b6b88, roughness: 0.2, metalness: 0.55 })),
        interiorMat: markShared(new THREE.MeshLambertMaterial({ color: 0x29323d })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ map: createCobblePlazaTex(), roughness: 0.9 }))
    };

    return cachedShopAssets;
}

function addLargeShopPavilion(group, colliders, x, z, rotY, sizeVariant, style, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    // 4 גדלים ופרופורציות שונות למבנים גדולים (מבנה אחד בכל רבע)
    const dims = [
        { w: 20.0, h: 6.4, d: 14.0, winW: 9.0, hasUpper: false, sideWing: false }, // מבנה רחב במיוחד
        { w: 17.5, h: 7.2, d: 15.0, winW: 7.6, hasUpper: true,  sideWing: false }, // מבנה גבוה עם קומה עליונה נסוגה
        { w: 18.5, h: 6.6, d: 13.5, winW: 8.2, hasUpper: false, sideWing: true  }, // מבנה עם אגף צדדי מדורג
        { w: 16.5, h: 6.8, d: 14.5, winW: 7.0, hasUpper: false, sideWing: false }  // ביתן גדול קלאסי
    ][sizeVariant % 4];

    const { w, h, d, winW, hasUpper, sideWing } = dims;
    const fz = d * 0.5;
    const winX = -2.2;

    // 1. מסד תחתון + גוף המבנה הראשי + כותרת גג
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 0.2, 0, w + 0.2, 0.4, d + 0.2);
    addPart(sg, a.unitBox, style.wallMat, 0, h * 0.5, 0, w, h, d);
    addPart(sg, a.unitBox, a.darkSteelMat, 0, h + 0.25, 0, w + 0.5, 0.5, d + 0.5);

    let maxH = h + 0.5;

    if (hasUpper) {
        addPart(sg, a.unitBox, style.wallMat, -1.0, h + 1.55, -0.8, w * 0.64, 2.1, d * 0.68);
        addPart(sg, a.unitBox, a.darkSteelMat, -1.0, h + 2.72, -0.8, w * 0.68, 0.28, d * 0.72);
        maxH = h + 2.86;
    }

    if (sideWing) {
        addPart(sg, a.unitBox, a.darkSteelMat, w * 0.5 - 2.4, h + 0.85, 0.4, 4.4, 1.1, d * 0.78);
        maxH = Math.max(maxH, h + 1.4);
    }

    // 2. אשנב תצוגה ושירות גדול + דלפק עץ חיצוני בחזית
    addPart(sg, a.unitBox, a.darkSteelMat, winX, 2.35, fz + 0.05, winW + 0.4, 2.3, 0.16);
    addPart(sg, a.unitBox, a.interiorMat,  winX, 2.35, fz + 0.10, winW, 2.0, 0.1);
    addPart(sg, a.unitBox, a.woodCounterMat, winX, 1.15, fz + 0.45, winW + 0.8, 0.22, 0.9);

    // 3. דלת כניסה כפולה עם מסגרת פלדה (מוכנה לכניסה עתידית)
    const doorX = w * 0.5 - 2.6;
    addPart(sg, a.unitBox, a.darkSteelMat, doorX, 1.75, fz + 0.05, 2.6, 3.5, 0.16);
    addPart(sg, a.unitBox, a.glassMat,     doorX, 1.75, fz + 0.10, 2.25, 3.2, 0.1);
    addPart(sg, a.unitBox, a.darkSteelMat, doorX, 1.75, fz + 0.15, 0.1, 3.2, 0.06);

    // 4. סוכך בד מפוספס רחב מעל האשנב
    const awning = addPart(sg, a.unitBox, style.awningMat, winX, 3.85, fz + 1.05, winW + 1.2, 0.18, 2.1);
    awning.rotation.x = 0.22;

    // 5. שלט צמוד לקיר בחלק העליון של החזית
    const signMats = [
        style.signEdgeMat, style.signEdgeMat,
        style.signEdgeMat, style.signEdgeMat,
        style.signFaceMat, style.signEdgeMat
    ];
    addPart(sg, a.unitBox, signMats, 0, h - 0.85, fz + 0.08, Math.min(w * 0.68, 11.5), 1.15, 0.16);

    // קוליידר למבנה הגדול
    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, maxH * 0.5, z),
        new THREE.Vector3(swap ? d : w, maxH, swap ? w : d)
    ));
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();

    // ריצוף אבנים משתלבות נקי ואחיד על כל הסלוט (בלי עצים, שדה או מסגרות)
    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(63, 63, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.12, bz);
    group.add(plaza);

    // חלוקה ל-4: מבנה אחד גדול בכל רבע, פונה אל המעבר המרכזי
    const quadrants = [
        { ox: -17.5, oz: -17.5, rotY: 0 },
        { ox:  17.5, oz: -17.5, rotY: 0 },
        { ox: -17.5, oz:  17.5, rotY: Math.PI },
        { ox:  17.5, oz:  17.5, rotY: Math.PI }
    ];

    const baseSeed = Math.abs(gx * 5 + gz * 7 + idx * 3);

    quadrants.forEach((q, qIdx) => {
        const sizeVariant = (baseSeed + qIdx) % 4;
        const style = a.storeStyles[(baseSeed + qIdx * 2) % a.storeStyles.length];
        addLargeShopPavilion(group, colliders, bx + q.ox, bz + q.oz, q.rotY, sizeVariant, style, a);
    });
}
