עדכנתי את הגגות ואת השלטים ב־js/regions/shoppingZone.js:
• גגות בסגנון מרכז ההייטק: החלפתי את הגגות במסת מעקה אלומיניום בהיר וחלק (trimMat: #e2e8f0 עם metalness: 0.3, roughness: 0.4) וביתן גג מרכזי מפלדה אדריכלית כהה (darkSteelMat: #334155), ללא יחידות מיזוג מפוזרות — בדיוק כמו ב־hitechZone.js.
• שלטים גדולים, רחבים ומגוונים: הגדלתי את השלטים לרוחב כמעט מלא של החזית (w - 2.2 מטר) ובגובה 1.85 מטר עם טקסט גדול וחד, ועיצבתי פלטה עשירה ומגוונת של 8 מותגים בצבעים הרמוניים ומתאימים לחיפוי האבן והאלומיניום (כחול-נייבי, בורדו-יין, ירוק-יער, טרקוטה, סגול-חציל, טורקיז-עמוק, אוקר-חם ופחם-אדריכלי).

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

function createWideSignTex(label, bgHex, textHex) {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 160;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 768, 160);

    ctx.fillStyle = textHex;
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 384, 82);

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
        { label: 'SUPER-PHARM',    bg: '#1d4ed8', text: '#ffffff', edge: 0x1d4ed8 },
        { label: 'AROMA ESPRESSO', bg: '#991b1b', text: '#fef2f2', edge: 0x991b1b },
        { label: 'FOX HOME',       bg: '#b45309', text: '#fffbeb', edge: 0xb45309 },
        { label: 'GOLF & CO',      bg: '#15803d', text: '#f0fdf4', edge: 0x15803d },
        { label: 'I-DIGITAL',      bg: '#0f766e', text: '#f0fdfa', edge: 0x0f766e },
        { label: 'CASTRO',         bg: '#5b21b6', text: '#f5f3ff', edge: 0x5b21b6 },
        { label: 'STEIMATZKY',     bg: '#9a3412', text: '#fff7ed', edge: 0x9a3412 },
        { label: 'ZARA',           bg: '#334155', text: '#f8fafc', edge: 0x334155 }
    ];

    const brandSigns = brands.map(b => ({
        faceMat: markShared(new THREE.MeshBasicMaterial({ map: createWideSignTex(b.label, b.bg, b.text) })),
        edgeMat: markShared(new THREE.MeshLambertMaterial({ color: b.edge }))
    }));

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),

        plazaMat: markShared(new THREE.MeshStandardMaterial({ map: createInterlockPlazaTex(), roughness: 0.88 })),
        stoneLightMat,
        stoneWarmMat,
        concreteLightMat,
        // חומרי גג זהים למרכז ההייטק (hitechZone.js)
        hitechTrimMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),
        hitechDarkSteelMat: markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.5 })),
        aluFrameMat: markShared(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.45 })),
        canopyMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),
        showcaseMat: markShared(new THREE.MeshStandardMaterial({
            map: createGlassShowcaseTex(),
            roughness: 0.16,
            metalness: 0.5
        })),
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
        { w: 23.0, h: 7.8, d: 15.0, roofStyle: 'stepped'  },
        { w: 20.5, h: 6.6, d: 14.0, roofStyle: 'penthouse' },
        { w: 21.5, h: 7.0, d: 14.5, roofStyle: 'penthouse' },
        { w: 19.0, h: 6.4, d: 14.0, roofStyle: 'cap'      }
    ][variant % 4];

    const { w, h, d, roofStyle } = specs;
    const fz = d * 0.5;
    let totalH = h + 0.7;

    // 1. גוף הבניין הראשי
    addPart(sg, a.unitBox, wallMat, 0, h * 0.5, 0, w, h, d);

    // 2. גג בסגנון מרכז ההייטק (פרופיל אלומיניום בהיר היקפי + מסת גג מפלדה כהה)
    if (roofStyle === 'stepped') {
        const h2 = 3.6, w2 = w * 0.65, d2 = d * 0.68;
        addPart(sg, a.unitBox, a.hitechTrimMat, 0, h + 0.35, 0, w + 0.6, 0.7, d + 0.6);
        addPart(sg, a.unitBox, a.concreteLightMat, 0, h + 0.7 + h2 * 0.5, -0.8, w2, h2, d2);
        addPart(sg, a.unitBox, a.showcaseMat, 0, h + 2.4, -0.8 + d2 * 0.5 + 0.03, w2 * 0.72, 1.8, 0.07);
        addPart(sg, a.unitBox, a.hitechTrimMat, 0, h + 0.7 + h2 + 0.35, -0.8, w2 + 0.6, 0.7, d2 + 0.6);
        totalH = h + h2 + 1.4;
    } else if (roofStyle === 'penthouse') {
        addPart(sg, a.unitBox, a.hitechTrimMat, 0, h + 0.3, 0, w + 0.5, 0.6, d + 0.5);
        addPart(sg, a.unitBox, a.hitechDarkSteelMat, 0, h + 1.4, 0, w - 3.6, 1.8, d - 3.6);
        totalH = h + 2.3;
    } else {
        addPart(sg, a.unitBox, a.hitechTrimMat, 0, h + 0.4, 0, w + 0.6, 0.8, d + 0.6);
        addPart(sg, a.unitBox, a.hitechDarkSteelMat, 0, h + 0.95, 0, w - 2.0, 0.3, d - 2.0);
        totalH = h + 1.1;
    }

    // 3. ויטרינות זכוכית ודלת כניסה בחזית (+Z)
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

    // 5. שלט חנות רחב וגדול בהרבה מעל הגגון
    const signW = w - 2.2;
    const signH = 1.85;
    const signMats = [
        signObj.edgeMat, signObj.edgeMat,
        signObj.edgeMat, signObj.edgeMat,
        signObj.faceMat, signObj.edgeMat
    ];
    addPart(sg, a.unitBox, signMats, 0, h - 1.25, fz + 0.09, signW, signH, 0.18);

    // קוליידר למבנה
    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, totalH * 0.5, z),
        new THREE.Vector3(swap ? d : w, totalH, swap ? w : d)
    ));
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(75, 75, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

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
השתמש בקוד בזהירות.
const variant = (qIdx === anchorIdx) ? 0 : (1 + ((baseSeed + qIdx) % 3));
const wallMat = wallMaterials[(baseSeed + qIdx) % wallMaterials.length];
const signObj = a.brandSigns[(baseSeed * 3 + qIdx * 5) % a.brandSigns.length];
addRealisticStore(group, colliders, bx + q.ox, bz + q.oz, q.rotY, variant, wallMat, signObj, a);
});
}

<FollowUp>
תבדוק איך הגגות בסגנון ההייטק והשלטים הרחבים נראים עכשיו — ואם מרכז הקניות סגור לשביעות רצונך, לאיזה מהאזורים הבאים נעבור (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
