עדכנתי את js/regions/shoppingZone.js לפי כל הדרישות שלך (על בסיס cityZone.js):
• גגות בגוון של העיר המרכזית (0x2c3e50): החלפתי את השחור הכהה בגוון הכחול-פחם העדין והמוכר מ־cityZone.js (0x2c3e50).
• דלתות נקיות שלא עולות על החלונות: במקום שהדלת תודבק מעל חלון זכוכית, יצרתי בחזית 2 חלונות ראווה משמאל + דלת כניסה נפרדת ועצמאית מימין (עם פאנל אבן מפריד ביניהן, בלי שום חפיפה).
• רצפה פשוטה ופחות מפורטת: החלפתי את הפסיפס הצפוף של ה־16×16 באריחים גדולים, שקטים ועדינים (repeat.set(5, 5) עם ניגודיות נמוכה מאוד).
• מתחמי ישיבה חיצוניים (מדי פעם): ליד חלק מהחנויות נוספו פינות ישיבה עם שולחן עגול, 4 כיסאות מסביב ושמשייה לבנה מעל.
• עצים עירוניים מסודרים: שולבו עצים לאורך המדרחוב המרכזי.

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

function createSimplePlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#c4bfb6';
    ctx.fillRect(0, 0, size, size);

    // אריחים גדולים, רגועים ועדינים מאוד
    const tile = 128;
    ctx.fillStyle = '#cbc6bd';
    ctx.fillRect(2, 2, tile - 4, tile - 4);
    ctx.fillRect(tile + 2, tile + 2, tile - 4, tile - 4);

    ctx.fillStyle = '#beb9b0';
    ctx.fillRect(tile + 2, 2, tile - 4, tile - 4);
    ctx.fillRect(2, tile + 2, tile - 4, tile - 4);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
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
        { label: 'ZARA',           bg: '#2c3e50', text: '#f8fafc', edge: 0x2c3e50 }
    ];

    const brandSigns = brands.map(b => ({
        faceMat: markShared(new THREE.MeshBasicMaterial({ map: createWideSignTex(b.label, b.bg, b.text) })),
        edgeMat: markShared(new THREE.MeshLambertMaterial({ color: b.edge }))
    }));

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        cylGeo: markShared(new THREE.CylinderGeometry(1, 1, 1, 12)),
        umbrellaGeo: markShared(new THREE.ConeGeometry(1.75, 0.65, 12)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.25, 2.2, 6)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.65, 1)),

        plazaMat: markShared(new THREE.MeshStandardMaterial({ map: createSimplePlazaTex(), roughness: 0.88 })),
        stoneLightMat,
        stoneWarmMat,
        concreteLightMat,

        // גגות בגוון העיר המרכזית (0x2c3e50) + אלומיניום בהיר עדין
        cityRoofMat: markShared(new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.5, metalness: 0.25 })),
        hitechTrimMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),
        aluFrameMat: markShared(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.45 })),
        canopyMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),
        showcaseMat: markShared(new THREE.MeshStandardMaterial({
            map: createGlassShowcaseTex(),
            roughness: 0.16,
            metalness: 0.5
        })),

        // חומרים למתחמי ישיבה עם שמשייה לבנה ולעצים
        tableMat: markShared(new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.65 })),
        chairMat: markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.4 })),
        umbrellaWhiteMat: markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })),
        poleMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.6, roughness: 0.3 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true })),
        brandSigns
    };

    return cachedShopAssets;
}

function addSeatingSet(parent, x, z, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0.06, z);
    parent.add(sg);

    // שולחן עגול + רגל מרכזית
    addPart(sg, a.cylGeo, a.poleMat, 0, 0.38, 0, 0.07, 0.76, 0.07);
    addPart(sg, a.cylGeo, a.tableMat, 0, 0.78, 0, 0.72, 0.07, 0.72);

    // 4 כיסאות מסביב לשולחן
    const chairOffsets = [
        [0, 1.05, 0],
        [0, -1.05, Math.PI],
        [1.05, 0, Math.PI / 2],
        [-1.05, 0, -Math.PI / 2]
    ];
    chairOffsets.forEach(([cx, cz, rotY]) => {
        const cg = new THREE.Group();
        cg.position.set(cx, 0, cz);
        cg.rotation.y = rotY;
        addPart(cg, a.unitBox, a.chairMat, 0, 0.24, 0, 0.44, 0.48, 0.44);
        addPart(cg, a.unitBox, a.chairMat, 0, 0.68, 0.18, 0.44, 0.46, 0.08);
        sg.add(cg);
    });

    // שמשייה לבנה מעל השולחן
    addPart(sg, a.cylGeo, a.poleMat, 0, 1.45, 0, 0.045, 2.8, 0.045);
    const top = new THREE.Mesh(a.umbrellaGeo, a.umbrellaWhiteMat);
    top.position.set(0, 2.75, 0);
    sg.add(top);
}

function addRealisticStore(group, colliders, x, z, rotY, variant, wallMat, signObj, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    const specs = [
        { w: 23.0, h: 7.8, d: 15.0, roofStyle: 'stepped'   },
        { w: 20.5, h: 6.6, d: 14.0, roofStyle: 'penthouse' },
        { w: 21.5, h: 7.0, d: 14.5, roofStyle: 'penthouse' },
        { w: 19.0, h: 6.4, d: 14.0, roofStyle: 'cap'       }
    ][variant % 4];

    const { w, h, d, roofStyle } = specs;
    const fz = d * 0.5;
    let totalH = h + 0.7;

    // 1. גוף הבניין הראשי
    addPart(sg, a.unitBox, wallMat, 0, h * 0.5, 0, w, h, d);

    // 2. גג בגוון העיר המרכזית (0x2c3e50) + מסגרת בהירה
    if (roofStyle === 'stepped') {
        const h2 = 3.6, w2 = w * 0.65, d2 = d * 0.68;
        addPart(sg, a.unitBox, a.hitechTrimMat, 0, h + 0.35, 0, w + 0.6, 0.7, d + 0.6);
        addPart(sg, a.unitBox, a.concreteLightMat, 0, h + 0.7 + h2 * 0.5, -0.8, w2, h2, d2);
        addPart(sg, a.unitBox, a.showcaseMat, 0, h + 2.4, -0.8 + d2 * 0.5 + 0.03, w2 * 0.72, 1.8, 0.07);
        addPart(sg, a.unitBox, a.cityRoofMat, 0, h + 0.7 + h2 + 0.35, -0.8, w2 + 0.6, 0.7, d2 + 0.6);
        totalH = h + h2 + 1.4;
    } else if (roofStyle === 'penthouse') {
        addPart(sg, a.unitBox, a.hitechTrimMat, 0, h + 0.3, 0, w + 0.5, 0.6, d + 0.5);
        addPart(sg, a.unitBox, a.cityRoofMat, 0, h + 1.4, 0, w - 3.6, 1.8, d - 3.6);
        totalH = h + 2.3;
    } else {
        addPart(sg, a.unitBox, a.cityRoofMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
        totalH = h + 0.7;
    }

    // 3. חלונות זכוכית משמאל ודלת כניסה נפרדת מימין (ללא שום חפיפה ביניהם!)
    const doorAreaW = 3.6;
    const windowsAreaW = w - 2.4 - doorAreaW;
    const winW = (windowsAreaW - 0.8) * 0.5;

    // 2 חלונות זכוכית בחלק השמאלי של החזית
    for (let i = 0; i < 2; i++) {
        const wx = -w * 0.5 + 1.2 + winW * 0.5 + i * (winW + 0.8);
        addPart(sg, a.unitBox, a.aluFrameMat, wx, 1.8, fz + 0.02, winW, 3.0, 0.08);
השתמש בקוד בזהירות.
addPart(sg, a.unitBox, a.showcaseMat, wx, 1.8, fz + 0.05, winW - 0.22, 2.8, 0.05);
}
// דלת כניסה נפרדת בחלק הימני של החזית (מופרדת בקיר אבן, לא עולה על חלון)
const doorX = w * 0.5 - 1.2 - doorAreaW * 0.5;
addPart(sg, a.unitBox, a.aluFrameMat, doorX, 1.55, fz + 0.02, 2.3, 2.9, 0.08);
addPart(sg, a.unitBox, a.showcaseMat, doorX, 1.55, fz + 0.05, 2.1, 2.72, 0.05);
addPart(sg, a.unitBox, a.aluFrameMat, doorX, 1.55, fz + 0.08, 0.08, 2.72, 0.04);
// 4. גגון אלומיניום בהיר ועדין מעל החזית
addPart(sg, a.unitBox, a.canopyMat, 0, 3.55, fz + 0.9, w - 0.8, 0.18, 1.8);
// 5. שלט חנות רחב וגדול מעל הגגון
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
const variant = (qIdx === anchorIdx) ? 0 : (1 + ((baseSeed + qIdx) % 3));
const wallMat = wallMaterials[(baseSeed + qIdx) % wallMaterials.length];
const signObj = a.brandSigns[(baseSeed * 3 + qIdx * 5) % a.brandSigns.length];
addRealisticStore(group, colliders, bx + q.ox, bz + q.oz, q.rotY, variant, wallMat, signObj, a);
// הוספת מתחם ישיבה חיצוני (שולחן, 4 כיסאות ושמשייה לבנה) מדי פעם מול חנויות
if ((baseSeed + qIdx) % 2 === 0) {
const seatZ = q.oz > 0 ? (q.oz - 10.5) : (q.oz + 10.5);
addSeatingSet(group, bx + q.ox - 3.2, bz + seatZ, a);
}
});
// עצים מסודרים לאורך שדרת הקניות המרכזית (באותו סגנון של העיר)
const treePositions = [
[bx - 27, bz],
[bx,      bz],
[bx + 27, bz]
];
treePositions.forEach(([tx, tz], tIdx) => {
if ((baseSeed + tIdx) % 2 === 0 || tIdx === 1) {
const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
trunk.position.set(tx, 1.16, tz);
const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
crown.position.set(tx, 3.1, tz);
group.add(trunk, crown);
}
});
}

<FollowUp>
תבדוק איך המתחם נראה עכשיו עם הגגות בגוון העיר, הדלתות הנפרדות, הרצפה הפשוטה, פינות הישיבה עם השמשיות הלבנות והעצים — ואם מרכז הקניות סגור מבחינתך, לאיזה מהאזורים הבאים נעבור (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
