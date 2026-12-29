עדכנתי את js/regions/shoppingZone.js לפי שני השינויים המדויקים:
• תמיד שורה של 3 פינות ישיבה במרכז המשבצת: בכל משבצת מופיעות בקביעות 3 פינות ישיבה לבנות מיושרות במרכז ([-9.5, 0, 9.5] על קו z = 0).
• פנסי הרחוב ממורכזים בדיוק באמצע כל קצה משבצת: במקום ההסטות (±14) שהיו בעיר, מיקמתי את 4 הפנסים בדיוק במרכז של כל אחד מארבעת שולי המשבצת ([bx - 31.5, bz], [bx + 31.5, bz], [bx, bz - 31.5], [bx, bz + 31.5]), פונים כלפי חוץ אל הרחוב.
(וודא שב־js/regions/chunkGrid.js מוגדרת ההעברה של l עבור shopping: shopping: (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildShoppingSlot(g, c, l, bx, bz, gx, gz, idx),)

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
    let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1442695041);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return (n ^ (n >>> 16)) >>> 0;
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
        cylGeo: markShared(new THREE.CylinderGeometry(1, 1, 1, 14)),
        umbrellaGeo: markShared(new THREE.ConeGeometry(2.15, 0.75, 14)),

        poleGeo: markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 5)),
        bulbGeo: markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45)),
        poleMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b })),
        sharedBulbMat: markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 })),

        plazaMat: markShared(new THREE.MeshStandardMaterial({ map: createBalancedPlazaTex(), roughness: 0.86 })),
        wallVariants,
        upperBoxMats,

        cityRoofMat: markShared(new THREE.MeshStandardMaterial({ color: 0x2c3e50 })),
        hitechTrimMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),
        canopyMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),

        pureWhiteMat: markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 })),
        brandSigns
    };

    return cachedShopAssets;
}

function addWhiteSeatingSet(parent, x, z, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0.06, z);
    parent.add(sg);

    addPart(sg, a.cylGeo, a.pureWhiteMat, 0, 0.45, 0, 0.11, 0.9, 0.11);
    addPart(sg, a.cylGeo, a.pureWhiteMat, 0, 0.92, 0, 0.88, 0.09, 0.88);

    const chairOffsets = [
        [0, 1.38, 0],
        [0, -1.38, Math.PI],
        [1.38, 0, Math.PI / 2],
        [-1.38, 0, -Math.PI / 2]
    ];
    chairOffsets.forEach(([cx, cz, cRot]) => {
        const cg = new THREE.Group();
        cg.position.set(cx, 0, cz);
        cg.rotation.y = cRot;
        addPart(cg, a.unitBox, a.pureWhiteMat, 0, 0.28, 0, 0.62, 0.56, 0.62);
השתמש בקוד בזהירות.
addPart(cg, a.unitBox, a.pureWhiteMat, 0, 0.86, 0.25, 0.62, 0.64, 0.11);
sg.add(cg);
});
addPart(sg, a.cylGeo, a.pureWhiteMat, 0, 1.65, 0, 0.07, 3.2, 0.07);
const top = new THREE.Mesh(a.umbrellaGeo, a.pureWhiteMat);
top.position.set(0, 3.15, 0);
sg.add(top);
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
const quadrants = [
{ ox: -18.5, oz: -18.5, rotY: 0 },
{ ox:  18.5, oz: -18.5, rotY: 0 },
{ ox: -18.5, oz:  18.5, rotY: Math.PI },
{ ox:  18.5, oz:  18.5, rotY: Math.PI }
];
const slotHash = hashSeed(gx, gz, idx);
const anchorIdx = slotHash % 4;
quadrants.forEach((q, qIdx) => {
const qHash = hashSeed(slotHash, qIdx, 19);
const variant = (qIdx === anchorIdx) ? 0 : (1 + (qHash % 3));
const wallBoxMats = a.wallVariants[(qHash >>> 3) % a.wallVariants.length];
const signObj = a.brandSigns[(qHash >>> 6) % a.brandSigns.length];
const jitterX = (seededFloat(qHash, 1) - 0.5) * 1.6;
const jitterZ = (seededFloat(qHash, 2) - 0.5) * 1.2;
addRealisticStore(
group, colliders,
bx + q.ox + jitterX,
bz + q.oz + jitterZ,
q.rotY, variant, wallBoxMats, signObj, a
);
});
// תמיד שורה של 3 פינות ישיבה לבנות מיושרות בדיוק במרכז המשבצת
[-9.5, 0, 9.5].forEach(sx => {
addWhiteSeatingSet(group, bx + sx, bz, a);
});
// פנסי רחוב בדיוק באמצע של כל קצה משבצת (במקום הסטות לאורך הקצה)
const lampDefs = [
{ x: bx - 31.5, z: bz,        dx: -1, dz:  0 },
{ x: bx + 31.5, z: bz,        dx:  1, dz:  0 },
{ x: bx,        z: bz - 31.5, dx:  0, dz: -1 },
{ x: bx,        z: bz + 31.5, dx:  0, dz:  1 }
];
const polesIM = new THREE.InstancedMesh(a.poleGeo, a.poleMat, lampDefs.length);
const armsIM = new THREE.InstancedMesh(a.unitBox, a.poleMat, lampDefs.length);
const bulbsIM = new THREE.InstancedMesh(a.bulbGeo, a.sharedBulbMat, lampDefs.length);
const armLen = 1.6;
for (let i = 0; i < lampDefs.length; i++) {
const l = lampDefs[i];
_dummy.rotation.set(0, 0, 0);
_dummy.position.set(l.x, 3.18, l.z);
_dummy.scale.set(1, 1, 1);
_dummy.updateMatrix();
polesIM.setMatrixAt(i, _dummy.matrix);
_dummy.position.set(l.x + l.dx * (armLen * 0.5), 6.18, l.z + l.dz * (armLen * 0.5));
_dummy.scale.set(l.dx !== 0 ? armLen : 0.12, 0.12, l.dz !== 0 ? armLen : 0.12);
_dummy.updateMatrix();
armsIM.setMatrixAt(i, _dummy.matrix);
_dummy.position.set(l.x + l.dx * (armLen - 0.15), 6.08, l.z + l.dz * (armLen - 0.15));
_dummy.scale.set(1, 1, 1);
_dummy.updateMatrix();
bulbsIM.setMatrixAt(i, _dummy.matrix);
}
group.add(polesIM, armsIM, bulbsIM);
if (lamps && !lamps.includes(a.sharedBulbMat)) lamps.push(a.sharedBulbMat);
}

<FollowUp>
אם מרכז הקניות סגור לשביעות רצונך, לאיזה מהאזורים הבאים נעבור (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
