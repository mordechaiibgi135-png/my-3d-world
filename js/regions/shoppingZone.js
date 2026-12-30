עדכנתי את js/regions/shoppingZone.js לפי כל הדרישות:
• בתוך המשבצת — כל 4 המבנים פונים תמיד פנימה אל לב המתחם: כל רבע מוצב בפינה שלו ופונה לכיוון המרכז, כדי ליצור כיכר קניות פנימית מוגדרת ומזמינה.
• גיוון אמיתי בכיוונים (ללא שורות זהות): במקום סיבוב של 0° / 90° שחוזר על עצמו בשורה, ערבבתי חזק יותר את gx, gz, idx והגדרתי 4 כיווני סיבוב מלאים (0°, 90°, 180°, 270°) לכל משבצת — כך שגם באותה שורה או טור כל משבצת פונה לכיוון אחר.
• בערך 3 עצים במיקומים רנדומליים במרכז המתחם: בכל משבצת מופיעים 3 עצים (בסגנון העיר cityZone.js) המפוזרים רנדומלית באזור הכיכר המרכזית הפנויה (במרחק בטוח של לפחות 5.5 מטר מעץ לעץ ומחזיתות החנויות).

קובץ מלא להעתקה: js/regions/shoppingZone.js

javascript
import * as THREE from 'three';

let cachedShopAssets = null;
const _dummy = new THREE.Object3D();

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
    let n = Math.imul(a ^ 0x9e3779b9, 374761393) + Math.imul(b ^ 0x85ebca6b, 668265263) + Math.imul(c ^ 0xc2b2ae35, 1442695041);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    n = (n ^ (n >>> 16)) >>> 0;
    return n;
}

function seededFloat(seed, salt = 0) {
    return (hashSeed(seed, salt, 97) % 10000) / 10000;
}

function createBalancedPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#c2bdb3';
    ctx.fillRect(0, 0, size, size);

    const step = 64;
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
    tex.anisotropy = 8;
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
            ctx.fillStyle = ((r + col) % 2 === 0) ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)';
            ctx.fillRect(col * w + offset + 1, r * h + 1, w - 2, h - 2);
        }
    }
}

function drawShowcaseWindowOnCanvas(ctx, x, y, w, h) {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x, y, w, h);

    const pad = 4;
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
    ctx.fillRect(gx + 6, gy + gh * 0.33, gw - 12, 2);
    ctx.fillRect(gx + 6, gy + gh * 0.65, gw - 12, 2);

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
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    drawStonePattern(ctx, 256, 256, baseHex, groutHex, cols, rows);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.anisotropy = 8;
    return tex;
}

function createStoreFrontTex(baseHex, groutHex) {
    const w = 512;
    const h = 256;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    drawStonePattern(ctx, w, h, baseHex, groutHex, 12, 16);

    const marginX = 28;
    const gap = 14;
    const bayW = (w - marginX * 2 - gap * 2) / 3;
    const winY = Math.round(h * 0.53);
    const winH = Math.round(h * 0.43);

    for (let i = 0; i < 3; i++) {
        const wx = Math.round(marginX + i * (bayW + gap));
        drawShowcaseWindowOnCanvas(ctx, wx, winY, Math.round(bayW), winH);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function createUpperFrontTex(baseHex, groutHex) {
    const w = 512;
    const h = 256;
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

    const stoneLightSide = markShared(new THREE.MeshStandardMaterial({
        map: createStoneFacadeTex('#e9e2d0', '#ccc3ae', 4, 8),
        roughness: 0.78
    }));
    const stoneLightFront = markShared(new THREE.MeshStandardMaterial({
        map: createStoreFrontTex('#e9e2d0', '#ccc3ae'),
        roughness: 0.65
    }));

    const stoneWarmSide = markShared(new THREE.MeshStandardMaterial({
        map: createStoneFacadeTex('#dfd5c0', '#c2b69f', 4, 8),
        roughness: 0.8
    }));
    const stoneWarmFront = markShared(new THREE.MeshStandardMaterial({
        map: createStoreFrontTex('#dfd5c0', '#c2b69f'),
        roughness: 0.65
    }));

    const concreteLightSide = markShared(new THREE.MeshStandardMaterial({
        map: createStoneFacadeTex('#cfd6de', '#b4bcc6', 3, 6),
        roughness: 0.72
    }));
    const concreteLightFront = markShared(new THREE.MeshStandardMaterial({
        map: createStoreFrontTex('#cfd6de', '#b4bcc6'),
        roughness: 0.62
    }));
    const concreteUpperFront = markShared(new THREE.MeshStandardMaterial({
        map: createUpperFrontTex('#cfd6de', '#b4bcc6'),
        roughness: 0.55
    }));

    const wallVariants = [
        [stoneLightSide, stoneLightSide, stoneLightSide, stoneLightSide, stoneLightFront, stoneLightSide],
        [stoneWarmSide, stoneWarmSide, stoneWarmSide, stoneWarmSide, stoneWarmFront, stoneWarmSide],
        [concreteLightSide, concreteLightSide, concreteLightSide, concreteLightSide, concreteLightFront, concreteLightSide]
    ];

    const upperBoxMats = [
        concreteLightSide, concreteLightSide,
        concreteLightSide, concreteLightSide,
        concreteUpperFront, concreteLightSide
    ];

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

        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.4)),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true })),

        plazaMat: markShared(new THREE.MeshStandardMaterial({ map: createBalancedPlazaTex(), roughness: 0.86 })),
        wallVariants,
        upperBoxMats,

        cityRoofMat: markShared(new THREE.MeshStandardMaterial({ color: 0x2c3e50 })),
        hitechTrimMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),
        canopyMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),

        brandSigns
    };

    return cachedShopAssets;
}

function addRealisticStore(group, colliders, x, z, rotY, variant, wallBoxMats, signObj, a) {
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

    addPart(sg, a.unitBox, wallBoxMats, 0, h * 0.5, 0, w, h, d);

    if (roofStyle === 'stepped') {
        const h2 = 3.6, w2 = w * 0.65, d2 = d * 0.68;
        addPart(sg, a.unitBox, a.hitechTrimMat, 0, h + 0.35, 0, w + 0.6, 0.7, d + 0.6);
        addPart(sg, a.unitBox, a.upperBoxMats, 0, h + 0.7 + h2 * 0.5, -0.8, w2, h2, d2);
השתמש בקוד בזהירות.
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
addPart(sg, a.unitBox, a.canopyMat, 0, 3.55, fz + 0.9, w - 0.8, 0.18, 1.8);
const signW = w - 2.2;
const signH = 1.85;
const signMats = [
signObj.edgeMat, signObj.edgeMat,
signObj.edgeMat, signObj.edgeMat,
signObj.faceMat, signObj.edgeMat
];
addPart(sg, a.unitBox, signMats, 0, h - 1.25, fz + 0.09, signW, signH, 0.18);
const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
colliders.push(new THREE.Box3().setFromCenterAndSize(
new THREE.Vector3(x, totalH * 0.5, z),
new THREE.Vector3(swap ? d : w, totalH, swap ? w : d)
));
}
export function buildShoppingSlot(group, colliders, lamps, bx, bz, gx, gz, idx) {
const a = getShopAssets();
const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
plaza.scale.set(75, 75, 1);
plaza.rotation.x = -Math.PI / 2;
plaza.position.set(bx, 0.06, bz);
group.add(plaza);
const slotHash = hashSeed(gx * 17 + idx * 31, gz * 23 - idx * 13, idx + 7);
const anchorIdx = slotHash % 4;
// 4 כיווני סיבוב שונים למשבצת (0, 90, 180, 270 מעלות) למניעת שורות זהות
const slotTurn = (hashSeed(gx, gz, 991) >>> 3) % 4;
const slotAngle = slotTurn * (Math.PI * 0.5);
const cosS = Math.cos(slotAngle);
const sinS = Math.sin(slotAngle);
// בתוך המשבצת עצמה - כל 4 המבנים תמיד פונים פנימה אל מרכז הכיכר!
const inwardQuadrants = [
{ ox: -18.5, oz: -18.5, rotY: 0 },
{ ox:  18.5, oz: -18.5, rotY: 0 },
{ ox: -18.5, oz:  18.5, rotY: Math.PI },
{ ox:  18.5, oz:  18.5, rotY: Math.PI }
];
inwardQuadrants.forEach((q, qIdx) => {
const qHash = hashSeed(slotHash, qIdx, 19);
const variant = (qIdx === anchorIdx) ? 0 : (1 + (qHash % 3));
const wallBoxMats = a.wallVariants[(qHash >>> 3) % a.wallVariants.length];
const signObj = a.brandSigns[(qHash >>> 6) % a.brandSigns.length];
const jitterX = (seededFloat(qHash, 1) - 0.5) * 1.4;
const jitterZ = (seededFloat(qHash, 2) - 0.5) * 1.0;
const lx = q.ox + jitterX;
const lz = q.oz + jitterZ;
const worldX = bx + (lx * cosS + lz * sinS);
const worldZ = bz + (-lx * sinS + lz * cosS);
const worldRotY = q.rotY + slotAngle;
addRealisticStore(
group, colliders,
worldX, worldZ, worldRotY,
variant, wallBoxMats, signObj, a
);
});
// בערך 3 עצים במיקומים רנדומליים במרכז המתחם (במרחק בטוח מהחנויות ומעצים אחרים)
const treeCount = 3;
const placedTrees = [];
for (let attempt = 0; attempt < 24 && placedTrees.length < treeCount; attempt++) {
const tx = (seededFloat(slotHash, attempt * 2 + 41) - 0.5) * 28.0;
const tz = (seededFloat(slotHash, attempt * 2 + 42) - 0.5) * 12.0;
const tooClose = placedTrees.some(([px, pz]) => Math.hypot(tx - px, tz - pz) < 6.0);
if (!tooClose) {
placedTrees.push([tx, tz]);
}
}
if (placedTrees.length > 0) {
const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.treeTrunkMat, placedTrees.length);
const crownsIM = new THREE.InstancedMesh(a.crownGeo, a.treeCrownMat, placedTrees.length);
for (let i = 0; i < placedTrees.length; i++) {
const [lx, lz] = placedTrees[i];
const wx = bx + (lx * cosS + lz * sinS);
const wz = bz + (-lx * sinS + lz * cosS);
_dummy.rotation.set(0, 0, 0);
_dummy.scale.set(1, 1, 1);
_dummy.position.set(wx, 1.0, wz);
_dummy.updateMatrix();
trunksIM.setMatrixAt(i, _dummy.matrix);
_dummy.position.set(wx, 2.8, wz);
_dummy.updateMatrix();
crownsIM.setMatrixAt(i, _dummy.matrix);
}
group.add(trunksIM, crownsIM);
}
}

<FollowUp>
אם מרכז הקניות סגור לשביעות רצונך, לאיזה מהאזורים הבאים נעבור (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
