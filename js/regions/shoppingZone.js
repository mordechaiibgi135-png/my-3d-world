גיוונתי משמעותית את צורות המבנים בחלקים העליונים ב־js/regions/shoppingZone.js (6 סגנונות גג וקומה עליונה שונים לחלוטין), בלי לגעת בזכוכית, בגגון-מדף או בשלט החנות, ותוך שמירה על ביצועים קלים ומהירים ללא תקיעות.

מה שיניתי בחלקים העליונים של המבנים?

1. קומה שנייה עם חלון זכוכית (סטייל עוגן): קומה נסוגה מעל הבניין הראשי עם חלון זכוכית וכותרת כהה.
2. גג משופע / פריזמטי רחב: קומת עליית-גג מדורגת בצורת פירמידה קטומה עם פס היקפי בהיר.
3. זוג מגדלונים / גלריות עליונות (Twin Pavilions): שני נפחים עליונים נפרדים מימין ומשמאל לגג ליצירת קו רקיע מודרני.
4. גג גלילי (כיפת תצפית / רוטונדה): תוף גלילי רחב בולט מעל המבנה הראשי.
5. גג מדורג כפול (Double Tiered): שתי מדרגות גג אסימטריות — אגף גבוה בצד אחד ואגף בינוני בצד השני.
6. כותרת גג כפולה עם מסגרת מרחפת: מסגרת אלומיניום עליונה מוגבהת על עמודוני פינה מעל קו הגג הראשי.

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

function hashSeed(a, b, c = 0) {
    let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1442695041);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return (n ^ (n >>> 16)) >>> 0;
}

function createBalancedPlazaTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#c2bdb3';
    ctx.fillRect(0, 0, size, size);

    const step = 32;
    for (let y = 0; y < size; y += step) {
        const shift = ((y / step) % 2) * (step * 0.5);
        for (let x = -step; x < size + step; x += step) {
            const isAlt = ((x / step + y / step) % 2) === 0;
            ctx.fillStyle = isAlt ? '#c8c3b9' : '#bcb7ad';
            ctx.fillRect(x + shift + 1, y + 1, step - 2, step - 2);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 9);
    return tex;
}

function drawStonePattern(ctx, width, height, baseHex, groutHex, cols, rows) {
    ctx.fillStyle = groutHex;
    ctx.fillRect(0, 0, width, height);

    const w = width / cols;
    const h = height / rows;
    for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (w * 0.5);
        for (let col = -1; col <= cols; col++) {
            ctx.fillStyle = baseHex;
            ctx.fillRect(col * w + offset + 1, r * h + 1, w - 2, h - 2);
        }
    }
}

function drawShowcaseWindowOnCanvas(ctx, x, y, w, h) {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x, y, w, h);

    const pad = 2;
    const gx = x + pad;
    const gy = y + pad;
    const gw = w - pad * 2;
    const gh = h - pad * 2;

    const bg = ctx.createLinearGradient(0, gy, 0, gy + gh);
    bg.addColorStop(0, '#273c52');
    bg.addColorStop(0.55, '#3b5773');
    bg.addColorStop(1, '#2d445c');
    ctx.fillStyle = bg;
    ctx.fillRect(gx, gy, gw, gh);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(gx + 3, gy + gh * 0.33, gw - 6, 1);
    ctx.fillRect(gx + 3, gy + gh * 0.65, gw - 6, 1);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.moveTo(gx + gw * 0.10, gy);
    ctx.lineTo(gx + gw * 0.38, gy);
    ctx.lineTo(gx + gw * 0.14, gy + gh);
    ctx.lineTo(gx, gy + gh);
    ctx.closePath();
    ctx.fill();
}

function createStoneFacadeTex(baseHex, groutHex, cols = 4, rows = 8) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');

    drawStonePattern(ctx, 128, 128, baseHex, groutHex, cols, rows);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
}

function createStoreFrontTex(baseHex, groutHex) {
    const w = 256;
    const h = 128;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    drawStonePattern(ctx, w, h, baseHex, groutHex, 12, 16);

    const marginX = 14;
    const gap = 7;
    const bayW = (w - marginX * 2 - gap * 2) / 3;
    const winY = Math.round(h * 0.53);
    const winH = Math.round(h * 0.43);

    for (let i = 0; i < 3; i++) {
        const wx = Math.round(marginX + i * (bayW + gap));
        drawShowcaseWindowOnCanvas(ctx, wx, winY, Math.round(bayW), winH);
    }

    return new THREE.CanvasTexture(c);
}

function createUpperFrontTex(baseHex, groutHex) {
    const w = 256;
    const h = 128;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    drawStonePattern(ctx, w, h, baseHex, groutHex, 9, 12);

    const winW = Math.round(w * 0.72);
    const winH = Math.round(h * 0.50);
    const winX = Math.round((w - winW) * 0.5);
    const winY = Math.round(h * 0.28);
    drawShowcaseWindowOnCanvas(ctx, winX, winY, winW, winH);

    return new THREE.CanvasTexture(c);
}

function createWideSignTex(label, bgHex, textHex) {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 80;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 384, 80);

    ctx.fillStyle = textHex;
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 192, 41);

    return new THREE.CanvasTexture(c);
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const stoneLightSide = markShared(new THREE.MeshLambertMaterial({ map: createStoneFacadeTex('#e9e2d0', '#ccc3ae', 4, 8) }));
    const stoneLightFront = markShared(new THREE.MeshLambertMaterial({ map: createStoreFrontTex('#e9e2d0', '#ccc3ae') }));

    const stoneWarmSide = markShared(new THREE.MeshLambertMaterial({ map: createStoneFacadeTex('#dfd5c0', '#c2b69f', 4, 8) }));
    const stoneWarmFront = markShared(new THREE.MeshLambertMaterial({ map: createStoreFrontTex('#dfd5c0', '#c2b69f') }));

    const concreteLightSide = markShared(new THREE.MeshLambertMaterial({ map: createStoneFacadeTex('#cfd6de', '#b4bcc6', 3, 6) }));
    const concreteLightFront = markShared(new THREE.MeshLambertMaterial({ map: createStoreFrontTex('#cfd6de', '#b4bcc6') }));
    const concreteUpperFront = markShared(new THREE.MeshLambertMaterial({ map: createUpperFrontTex('#cfd6de', '#b4bcc6') }));

    const wallVariants = [
        {
            south: [stoneLightSide, stoneLightSide, stoneLightSide, stoneLightSide, stoneLightFront, stoneLightSide],
            north: [stoneLightSide, stoneLightSide, stoneLightSide, stoneLightSide, stoneLightSide, stoneLightFront],
            solid: stoneLightSide
        },
        {
            south: [stoneWarmSide, stoneWarmSide, stoneWarmSide, stoneWarmSide, stoneWarmFront, stoneWarmSide],
            north: [stoneWarmSide, stoneWarmSide, stoneWarmSide, stoneWarmSide, stoneWarmSide, stoneWarmFront],
            solid: stoneWarmSide
        },
        {
            south: [concreteLightSide, concreteLightSide, concreteLightSide, concreteLightSide, concreteLightFront, concreteLightSide],
            north: [concreteLightSide, concreteLightSide, concreteLightSide, concreteLightSide, concreteLightSide, concreteLightFront],
            solid: concreteLightSide
        }
    ];

    const upperBoxMats = {
        south: [concreteLightSide, concreteLightSide, concreteLightSide, concreteLightSide, concreteUpperFront, concreteLightSide],
        north: [concreteLightSide, concreteLightSide, concreteLightSide, concreteLightSide, concreteLightSide, concreteUpperFront]
    };

    const brands = [
        { label: 'SUPER-PHARM',    bg: '#1d4ed8', text: '#ffffff', edge: 0x1d4ed8 },
        { label: 'AROMA ESPRESSO', bg: '#991b1b', text: '#fef2f2', edge: 0x991b1b },
        { label: 'FOX HOME',       bg: '#b45309', text: '#fffbeb', edge: 0xb45309 },
        { label: 'GOLF & CO',      bg: '#15803d', text: '#f0fdf4', edge: 0x15803d },
        { label: 'I-DIGITAL',      bg: '#0f766e', text: '#f0fdfa', edge: 0x0f766e },
        { label: 'CASTRO',         bg: '#5b21b6', text: '#f5f3ff', edge: 0x5b21b6 },
        { label: 'STEIMATZKY',     bg: '#9a3412', text: '#fff7ed', edge: 0x9a3412 },
        { label: 'ZARA',           bg: '#2c3e50', text: '#f8fafc', edge: 0x2c3e50 }
    ];

    const brandSigns = brands.map(b => {
        const face = markShared(new THREE.MeshBasicMaterial({ map: createWideSignTex(b.label, b.bg, b.text) }));
        const edge = markShared(new THREE.MeshLambertMaterial({ color: b.edge }));
        return {
            south: [edge, edge, edge, edge, face, edge],
            north: [edge, edge, edge, edge, edge, face]
        };
    });

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        unitCyl: markShared(new THREE.CylinderGeometry(1, 1, 1, 16)),
        unitPyramidRoof: markShared(new THREE.CylinderGeometry(0.62, 1, 1, 4)),

        plazaMat: markShared(new THREE.MeshLambertMaterial({ map: createBalancedPlazaTex() })),
        wallVariants,
        upperBoxMats,

        cityRoofMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2c3e50 })),
        hitechTrimMat: markShared(new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })),
        canopyMat: markShared(new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })),
        aluAccentMat: markShared(new THREE.MeshLambertMaterial({ color: 0x94a3b8 })),

        brandSigns
    };

    return cachedShopAssets;
}

function addRealisticStore(group, colliders, x, z, faceNorth, variant, wallVariant, signVariant, a) {
    const specs = [
        { w: 23.0, h: 7.6, d: 15.0, roofStyle: 'steppedGlass' }, // 0: קומה שנייה מזכוכית
        { w: 21.0, h: 6.6, d: 14.2, roofStyle: 'angledCap'    }, // 1: גג פירמידה קטומה / משופע
        { w: 22.0, h: 6.8, d: 14.5, roofStyle: 'twinTowers'   }, // 2: זוג גלריות עליונות
        { w: 19.5, h: 6.5, d: 14.5, roofStyle: 'rotunda'      }, // 3: גג תוף גלילי עגול
        { w: 21.5, h: 6.7, d: 14.0, roofStyle: 'asymmetric'   }, // 4: מדרגות גג אסימטריות
        { w: 20.0, h: 6.8, d: 14.0, roofStyle: 'floatingDeck' }  // 5: מסגרת גג מרחפת על עמודונים
    ][variant % 6];

    const { w, h, d, roofStyle } = specs;
    const dir = faceNorth ? -1 : 1;
    const fz = z + dir * (d * 0.5);
    let totalH = h + 1.0;

    // 1. גוף הבניין הראשי (עם חלונות זכוכית מוטמעים בחזית)
    const wallMats = faceNorth ? wallVariant.north : wallVariant.south;
    addPart(group, a.unitBox, wallMats, x, h * 0.5, z, w, h, d);

    // 2. עיצוב מגוון בחלק העליון של הבניין
השתמש בקוד בזהירות.
if (roofStyle === 'steppedGlass') {
const h2 = 3.4, w2 = w * 0.65, d2 = d * 0.68;
const uz = z - dir * 0.8;
addPart(group, a.unitBox, a.hitechTrimMat, x, h + 0.35, z, w + 0.6, 0.7, d + 0.6);
addPart(group, a.unitBox, faceNorth ? a.upperBoxMats.north : a.upperBoxMats.south, x, h + 0.7 + h2 * 0.5, uz, w2, h2, d2);
addPart(group, a.unitBox, a.cityRoofMat, x, h + 0.7 + h2 + 0.35, uz, w2 + 0.6, 0.7, d2 + 0.6);
totalH = h + h2 + 1.4;
} else if (roofStyle === 'angledCap') {
addPart(group, a.unitBox, a.hitechTrimMat, x, h + 0.3, z, w + 0.5, 0.6, d + 0.5);
const pyr = addPart(group, a.unitPyramidRoof, a.cityRoofMat, x, h + 1.85, z, w * 1.18, 2.5, d * 1.18);
pyr.rotation.y = Math.PI * 0.25;
totalH = h + 3.1;
} else if (roofStyle === 'twinTowers') {
addPart(group, a.unitBox, a.hitechTrimMat, x, h + 0.3, z, w + 0.5, 0.6, d + 0.5);
const boxW = w * 0.32, boxD = d * 0.66;
addPart(group, a.unitBox, wallVariant.solid, x - w * 0.24, h + 1.65, z - dir * 0.4, boxW, 2.1, boxD);
addPart(group, a.unitBox, a.cityRoofMat, x - w * 0.24, h + 2.85, z - dir * 0.4, boxW + 0.5, 0.35, boxD + 0.5);
addPart(group, a.unitBox, wallVariant.solid, x + w * 0.24, h + 1.45, z - dir * 0.4, boxW, 1.7, boxD);
addPart(group, a.unitBox, a.cityRoofMat, x + w * 0.24, h + 2.45, z - dir * 0.4, boxW + 0.5, 0.35, boxD + 0.5);
totalH = h + 3.0;
} else if (roofStyle === 'rotunda') {
addPart(group, a.unitBox, a.hitechTrimMat, x, h + 0.3, z, w + 0.5, 0.6, d + 0.5);
const rad = Math.min(w, d) * 0.36;
addPart(group, a.unitCyl, wallVariant.solid, x, h + 1.85, z, rad, 2.5, rad);
addPart(group, a.unitCyl, a.cityRoofMat, x, h + 3.25, z, rad + 0.35, 0.35, rad + 0.35);
totalH = h + 3.45;
} else if (roofStyle === 'asymmetric') {
addPart(group, a.unitBox, a.cityRoofMat, x, h + 0.3, z, w + 0.5, 0.6, d + 0.5);
addPart(group, a.unitBox, wallVariant.solid, x - w * 0.16, h + 1.7, z - dir * 0.5, w * 0.52, 2.2, d * 0.7);
addPart(group, a.unitBox, a.hitechTrimMat, x - w * 0.16, h + 2.95, z - dir * 0.5, w * 0.52 + 0.5, 0.35, d * 0.7 + 0.5);
addPart(group, a.unitBox, a.cityRoofMat, x + w * 0.26, h + 1.15, z + dir * 0.3, w * 0.28, 1.1, d * 0.55);
totalH = h + 3.15;
} else {
addPart(group, a.unitBox, a.cityRoofMat, x, h + 0.3, z, w + 0.5, 0.6, d + 0.5);
const postH = 1.4;
const px = w * 0.42, pz = d * 0.38;
addPart(group, a.unitBox, a.aluAccentMat, x - px, h + 0.6 + postH * 0.5, z - pz, 0.45, postH, 0.45);
addPart(group, a.unitBox, a.aluAccentMat, x + px, h + 0.6 + postH * 0.5, z - pz, 0.45, postH, 0.45);
addPart(group, a.unitBox, a.aluAccentMat, x - px, h + 0.6 + postH * 0.5, z + pz, 0.45, postH, 0.45);
addPart(group, a.unitBox, a.aluAccentMat, x + px, h + 0.6 + postH * 0.5, z + pz, 0.45, postH, 0.45);
addPart(group, a.unitBox, a.hitechTrimMat, x, h + 0.6 + postH + 0.25, z, w - 0.8, 0.5, d - 0.8);
totalH = h + 2.5;
}
// 3. גגון-מדף בהיר ללא שינוי
addPart(group, a.unitBox, a.canopyMat, x, 3.55, fz + dir * 0.9, w - 0.8, 0.18, 1.8);
// 4. שלט חנות רחב ללא שינוי
const signMats = faceNorth ? signVariant.north : signVariant.south;
addPart(group, a.unitBox, signMats, x, h - 1.25, fz + dir * 0.09, w - 2.2, 1.85, 0.18);
colliders.push(new THREE.Box3().setFromCenterAndSize(
new THREE.Vector3(x, totalH * 0.5, z),
new THREE.Vector3(w, totalH, d)
));
}
export function buildShoppingSlot(group, colliders, lamps, bx, bz, gx, gz, idx) {
const a = getShopAssets();
const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
plaza.scale.set(75, 75, 1);
plaza.rotation.x = -Math.PI / 2;
plaza.position.set(bx, 0.06, bz);
group.add(plaza);
const slotHash = hashSeed(gx, gz, idx);
const quadrants = [
{ ox: -18.5, oz: -18.5, faceNorth: false },
{ ox:  18.5, oz: -18.5, faceNorth: false },
{ ox: -18.5, oz:  18.5, faceNorth: true  },
{ ox:  18.5, oz:  18.5, faceNorth: true  }
];
quadrants.forEach((q, qIdx) => {
const qHash = hashSeed(slotHash, qIdx, 19);
const variant = (qHash + qIdx * 2) % 6;
const wallVariant = a.wallVariants[(qHash >>> 3) % a.wallVariants.length];
const signVariant = a.brandSigns[(qHash >>> 6) % a.brandSigns.length];
addRealisticStore(
group, colliders,
bx + q.ox, bz + q.oz,
q.faceNorth, variant, wallVariant, signVariant, a
);
});
}

<FollowUp>
אם הגיוון החדש בגגות מרכז הקניות נראה מעולה והאזור סגור מבחינתך, לאיזה מהאזורים הבאים נעבור (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
