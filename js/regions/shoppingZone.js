הסרתי את הכביש שבאמצע והחלפתי את כל המסגרות השחורות החדות באלומיניום מוברש בהיר ואבן חול עדינה ב־js/regions/shoppingZone.js — כך שכל המתחם יושב על מדרחוב אבן משתלבת רציף ונקי, והמבנים נראים קלילים, טבעיים ומודרניים בלי שום "קווי מתאר שחורים" מסביב.

מה שיניתי עכשיו?

• ביטול הכביש באמצע: כל שטח המשבצת (75×75) הוא עכשיו מדרחוב אבן משתלבת רציף ואחיד ללא אספלט, ללא אבני שפה וללא סימוני חניה — כך שאפשר לטייל בחופשיות בין כל 4 המבנים.
• בלי מסגרות שחורות חדות:
	• הורדתי לחלוטין את מסגרות הפלדה השחורות מהבסיס של המבנים, מהגגות ומהגגונים.
	• הגגות והכותרות עשויים מאבן בהירה/טיח אדריכלי חלק (#ebe5da) ואלומיניום כסוף-אפרפר עדין (#cbd5e1).
	• ויטרינות הזכוכית ודלתות הכניסה ממוסגרות בפרופילי אלומיניום בהירים ודקים (#94a3b8) במקום קופסאות שחורות עבות.
	• גם השלטים מעוצבים בגוונים בהירים-חמים וטבעיים (ללא רקעים שחורים קודרים) עם גימור אלומיניום עדין.

קובץ מלא להעתקה: js/regions/shoppingZone.js

javascript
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

function createInterlockPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#b6b0a6';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    const shades = ['#cbc5bc', '#c2bcb2', '#d4cec5', '#b9b2a8'];
    for (let y = 0; y < size; y += tile) {
        const shift = ((y / tile) % 2) * (tile * 0.5);
        for (let x = -tile; x < size + tile; x += tile) {
            ctx.fillStyle = shades[((x + y) / tile + 8) % shades.length];
            ctx.fillRect(x + shift + 1.5, y + 1.5, tile - 3, tile - 3);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    tex.anisotropy = 8;
    return tex;
}

function createStoneFacadeTex(baseHex, groutHex, cols = 4, rows = 8) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = groutHex;
    ctx.fillRect(0, 0, 256, 256);

    const w = 256 / cols;
    const h = 256 / rows;
    for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (w * 0.5);
        for (let col = -1; col <= cols; col++) {
            ctx.fillStyle = baseHex;
            ctx.fillRect(col * w + offset + 1, r * h + 1, w - 2, h - 2);
            ctx.fillStyle = ((r + col) % 2 === 0) ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)';
            ctx.fillRect(col * w + offset + 1, r * h + 1, w - 2, h - 2);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.anisotropy = 8;
    return tex;
}

function createGlassShowcaseTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#4a6b88');
    bg.addColorStop(0.55, '#6889a6');
    bg.addColorStop(1, '#58728a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(18, 85, 220, 4);
    ctx.fillRect(18, 165, 220, 4);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath();
    ctx.moveTo(25, 0);
    ctx.lineTo(95, 0);
    ctx.lineTo(35, 256);
    ctx.lineTo(0, 256);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function createSoftSignTex(label, bgHex, textHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);

    ctx.fillStyle = textHex;
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 66);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const stoneLightMat = markShared(new THREE.MeshStandardMaterial({
        map: createStoneFacadeTex('#e9e2d0', '#ccc3ae', 4, 8),
        roughness: 0.78
    }));
    const stoneWarmMat = markShared(new THREE.MeshStandardMaterial({
        map: createStoneFacadeTex('#dfd5c0', '#c2b69f', 4, 8),
        roughness: 0.8
    }));
    const concreteLightMat = markShared(new THREE.MeshStandardMaterial({
        map: createStoneFacadeTex('#cfd6de', '#b4bcc6', 3, 6),
        roughness: 0.72
    }));

    const brands = [
        { label: 'SUPER-PHARM', bg: '#2c5282', text: '#ffffff', edge: 0x2c5282 },
        { label: 'AROMA ESPRESSO', bg: '#7c2d12', text: '#fef3c7', edge: 0x7c2d12 },
        { label: 'CASTRO', bg: '#f8fafc', text: '#334155', edge: 0xe2e8f0 },
        { label: 'FOX HOME', bg: '#92400e', text: '#fffbeb', edge: 0x92400e },
        { label: 'I-DIGITAL', bg: '#334155', text: '#f1f5f9', edge: 0x334155 },
        { label: 'ZARA', bg: '#e7e5e4', text: '#292524', edge: 0xd6d3d1 }
    ];

    const brandSigns = brands.map(b => ({
        faceMat: markShared(new THREE.MeshBasicMaterial({ map: createSoftSignTex(b.label, b.bg, b.text) })),
        edgeMat: markShared(new THREE.MeshLambertMaterial({ color: b.edge }))
    }));

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),

        plazaMat: markShared(new THREE.MeshStandardMaterial({ map: createInterlockPlazaTex(), roughness: 0.88 })),
        stoneLightMat,
        stoneWarmMat,
        concreteLightMat,
        trimLightMat: markShared(new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.55 })),
        aluFrameMat: markShared(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.45 })),
        canopyMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),
        showcaseMat: markShared(new THREE.MeshStandardMaterial({
            map: createGlassShowcaseTex(),
            roughness: 0.16,
            metalness: 0.5
        })),
        roofMat: markShared(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 })),
        hvacMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5, metalness: 0.35 })),
        brandSigns
    };

    return cachedShopAssets;
}

function addRealisticStore(group, colliders, x, z, rotY, variant, wallMat, signObj, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    const specs = [
        { w: 23.0, h: 7.6, d: 15.0, hasSecondFloor: true  },
        { w: 20.5, h: 6.4, d: 14.0, hasSecondFloor: false },
        { w: 21.5, h: 6.8, d: 14.5, hasSecondFloor: false },
        { w: 19.0, h: 6.2, d: 14.0, hasSecondFloor: false }
    ][variant % 4];

    const { w, h, d, hasSecondFloor } = specs;
    const fz = d * 0.5;
    let totalH = h + 0.35;

    // 1. גוף הבניין בחיפוי אבן/בטון בהיר + קרניז אבן בהיר (ללא מסגרות שחורות)
    addPart(sg, a.unitBox, wallMat, 0, h * 0.5, 0, w, h, d);
    addPart(sg, a.unitBox, a.trimLightMat, 0, h + 0.18, 0, w + 0.35, 0.36, d + 0.35);
    addPart(sg, a.unitBox, a.roofMat, 0, h + 0.38, 0, w - 0.3, 0.06, d - 0.3);

    // 2. קומה שנייה מדורגת לחנות העוגן או יחידות מיזוג בהירות על הגג
    if (hasSecondFloor) {
        const h2 = 3.6, w2 = w * 0.62, d2 = d * 0.65;
        addPart(sg, a.unitBox, a.concreteLightMat, -1.2, h + 0.36 + h2 * 0.5, -1.0, w2, h2, d2);
        addPart(sg, a.unitBox, a.trimLightMat, -1.2, h + 0.36 + h2 + 0.16, -1.0, w2 + 0.3, 0.32, d2 + 0.3);
        addPart(sg, a.unitBox, a.showcaseMat, -1.2, h + 2.15, -1.0 + d2 * 0.5 + 0.03, w2 * 0.72, 1.8, 0.07);
        totalH = h + h2 + 0.68;
    } else {
        addPart(sg, a.unitBox, a.hvacMat, -w * 0.22, h + 0.85, -1.5, 2.2, 0.9, 1.6);
        addPart(sg, a.unitBox, a.hvacMat,  w * 0.18, h + 0.75,  1.2, 1.8, 0.7, 1.4);
    }

    // 3. ויטרינות זכוכית עם פרופילי אלומיניום בהירים ודקים (ללא מסגרות שחורות חדות)
    const bays = 3;
    const bayW = (w - 2.4) / bays;
    for (let i = 0; i < bays; i++) {
        const bx = -w * 0.5 + 1.2 + bayW * (i + 0.5);
        const isDoorBay = (i === bays - 1);

        addPart(sg, a.unitBox, a.aluFrameMat, bx, 1.8, fz + 0.02, bayW - 0.5, 3.0, 0.08);
        addPart(sg, a.unitBox, a.showcaseMat, bx, 1.8, fz + 0.05, bayW - 0.68, 2.82, 0.05);

        if (isDoorBay) {
            addPart(sg, a.unitBox, a.aluFrameMat, bx, 1.55, fz + 0.08, 2.0, 2.55, 0.06);
            addPart(sg, a.unitBox, a.showcaseMat, bx, 1.55, fz + 0.10, 1.86, 2.44, 0.04);
            addPart(sg, a.unitBox, a.aluFrameMat, bx, 1.55, fz + 0.12, 0.06, 2.44, 0.03);
        }
    }

    // 4. גגון אלומיניום בהיר ועדין מעל החזית
    addPart(sg, a.unitBox, a.canopyMat, 0, 3.55, fz + 0.9, w - 0.8, 0.18, 1.8);

    // 5. שלט חנות נקי צמוד לחזית (ללא מסגרת שחורה)
    const signW = Math.min(w * 0.56, 10.5);
    const signH = 1.25;
    const signMats = [
        signObj.edgeMat, signObj.edgeMat,
        signObj.edgeMat, signObj.edgeMat,
        signObj.faceMat, signObj.edgeMat
    ];
    addPart(sg, a.unitBox, signMats, 0, h - 1.15, fz + 0.07, signW, signH, 0.14);

    // קוליידר למבנה
    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, totalH * 0.5, z),
        new THREE.Vector3(swap ? d : w, totalH, swap ? w : d)
    ));
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();

    // מדרחוב אבן משתלבת רציף על כל ה-75x75 (ללא כביש באמצע וללא מסגרת סביב המשבצת)
    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(75, 75, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    // חלוקה ל-4: מבנה חנות גדול אחד בכל רבע, פונה אל מדרחוב הקניות המרכזי
    const quadrants = [
        { ox: -18.5, oz: -17.5, rotY: 0 },
        { ox:  18.5, oz: -17.5, rotY: 0 },
        { ox: -18.5, oz:  17.5, rotY: Math.PI },
        { ox:  18.5, oz:  17.5, rotY: Math.PI }
    ];

    const baseSeed = Math.abs(gx * 3 + gz * 5 + idx);
    const anchorIdx = baseSeed % 4;
    const wallMaterials = [a.stoneLightMat, a.stoneWarmMat, a.concreteLightMat];

    quadrants.forEach((q, qIdx) => {
        const variant = (qIdx === anchorIdx) ? 0 : (1 + ((baseSeed + qIdx) % 3));
        const wallMat = wallMaterials[(baseSeed + qIdx) % wallMaterials.length];
השתמש בקוד בזהירות.
const signObj = a.brandSigns[(baseSeed + qIdx * 2) % a.brandSigns.length];
addRealisticStore(group, colliders, bx + q.ox, bz + q.oz, q.rotY, variant, wallMat, signObj, a);
});
}


