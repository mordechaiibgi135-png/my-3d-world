עדכנתי את js/regions/shoppingZone.js עם טקסטורת ריצוף עדינה של אבנים קטנות, וריכוז של פינות הישיבה והעצים במרכז המשבצת במרווחים בטוחים ונקיים:

מה שונה עכשיו?

• טקסטורת רצפה חדשה עם אלמנטים קטנים (createSmallPaversTex): החלפתי את המשבצות הענקיות באבני ריצוף קטנות, עדינות וריאליסטיות (32×16 פיקסלים שחוזרות 22×22 פעמים), בגוונים אפורים-טבעיים רכים שמשתלבים בלי ליצור רעש בעין.
• שתי פינות ישיבה לבנות במרכז המשבצת (מפוזרות במקומות משתנים): במקום לשים מושבים צמוד לחנויות, מיקמתי בדיוק 2 פינות ישיבה לבנות גדולות בתוך הכיכר המרכזית הפתוחה (ברוטציה/מיקום אסימטרי עדין שמשתנה בין משבצות, במרחק בטוח של יותר מ־7 מטר זו מזו ומחזיתות החנויות).
• עצים מפוזרים סביב פינות הישיבה במרכז (ללא מגע): 3–4 עצים מפוזרים באופן טבעי סביב אזור הישיבה המרכזי ובשולי הכיכר הפנימית, כשלכל עץ יש מרחק נקי של לפחות 6 מטר מפינות הישיבה, מהעצים האחרים ומקירות החנויות.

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

function createSmallPaversTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    // רקע פוגות עדין
    ctx.fillStyle = '#758283';
    ctx.fillRect(0, 0, size, size);

    // אבני ריצוף קטנות ועדינות (לא משבצות ענק)
    const rows = 16;
    const cols = 8;
    const rh = size / rows;
    const cw = size / cols;
    const shades = ['#828f90', '#7c898a', '#889596', '#788586'];

    for (let r = 0; r < rows; r++) {
        const shift = (r % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
            const idx = Math.abs(r * 5 + col * 3) % shades.length;
            ctx.fillStyle = shades[idx];
            ctx.fillRect(col * cw + shift + 1, r * rh + 1, cw - 2, rh - 2);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 22);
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
        cylGeo: markShared(new THREE.CylinderGeometry(1, 1, 1, 14)),
        umbrellaGeo: markShared(new THREE.ConeGeometry(2.15, 0.75, 14)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        plazaMat: markShared(new THREE.MeshStandardMaterial({ map: createSmallPaversTex(), roughness: 0.85 })),
        stoneLightMat,
        stoneWarmMat,
        concreteLightMat,

        cityRoofMat: markShared(new THREE.MeshStandardMaterial({ color: 0x2c3e50 })),
        hitechTrimMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),
        aluFrameMat: markShared(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.45 })),
        canopyMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 })),
        showcaseMat: markShared(new THREE.MeshStandardMaterial({
            map: createGlassShowcaseTex(),
            roughness: 0.16,
            metalness: 0.5
        })),

        pureWhiteMat: markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 })),
        treeTrunkMat: markShared(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 })),
        treeCrownMat: markShared(new THREE.MeshStandardMaterial({ color: 0x2e7d32, flatShading: true })),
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
    chairOffsets.forEach(([cx, cz, rotY]) => {
        const cg = new THREE.Group();
        cg.position.set(cx, 0, cz);
        cg.rotation.y = rotY;
        addPart(cg, a.unitBox, a.pureWhiteMat, 0, 0.28, 0, 0.62, 0.56, 0.62);
        addPart(cg, a.unitBox, a.pureWhiteMat, 0, 0.86, 0.25, 0.62, 0.64, 0.11);
        sg.add(cg);
    });

    addPart(sg, a.cylGeo, a.pureWhiteMat, 0, 1.65, 0, 0.07, 3.2, 0.07);
    const top = new THREE.Mesh(a.umbrellaGeo, a.pureWhiteMat);
    top.position.set(0, 3.15, 0);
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

    addPart(sg, a.unitBox, wallMat, 0, h * 0.5, 0, w, h, d);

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

    const bays = 3;
    const bayW = (w - 2.4) / bays;
    for (let i = 0; i < bays; i++) {
        const wx = -w * 0.5 + 1.2 + bayW * (i + 0.5);
        addPart(sg, a.unitBox, a.aluFrameMat, wx, 1.8, fz + 0.02, bayW - 0.55, 3.0, 0.08);
        addPart(sg, a.unitBox, a.showcaseMat, wx, 1.8, fz + 0.05, bayW - 0.75, 2.8, 0.05);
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
השתמש בקוד בזהירות.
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
// 4 מבני חנויות גדולים בפינות המשבצת (החזיתות הפנימיות מסתיימות ב-z = +-11, כך שמרכז הכיכר פנוי מ-z=-11 עד z=+11)
const quadrants = [
{ ox: -18.5, oz: -18.5, rotY: 0 },
{ ox:  18.5, oz: -18.5, rotY: 0 },
{ ox: -18.5, oz:  18.5, rotY: Math.PI },
{ ox:  18.5, oz:  18.5, rotY: Math.PI }
];
const baseSeed = Math.abs(gx * 3 + gz * 5 + idx);
const anchorIdx = baseSeed % 4;
const wallMaterials = [a.stoneLightMat, a.stoneWarmMat, a.concreteLightMat];
quadrants.forEach((q, qIdx) => {
const variant = (qIdx === anchorIdx) ? 0 : (1 + ((baseSeed + qIdx) % 3));
const wallMat = wallMaterials[(baseSeed + qIdx) % wallMaterials.length];
const signObj = a.brandSigns[(baseSeed * 3 + qIdx * 5) % a.brandSigns.length];
addRealisticStore(group, colliders, bx + q.ox, bz + q.oz, q.rotY, variant, wallMat, signObj, a);
});
// תצורות מאוזנות במרכז המשבצת: 2 פינות ישיבה לבנות + עצים סביבן (במרחק בטוח זו מזו, מעצים ומחנויות)
const centerLayouts = [
{
seats: [[-8.5, -2.5], [8.5, 2.5]],
trees: [[0, -5.5], [0, 5.5], [-17.5, 2.5], [17.5, -2.5]]
},
{
seats: [[-6.5, 3.0], [10.5, -2.5]],
trees: [[2.0, -4.5], [-15.5, -2.5], [19.5, 3.5], [0, 6.0]]
},
{
seats: [[-10.5, -2.0], [6.5, 3.0]],
trees: [[-2.0, 5.0], [15.5, -3.0], [-19.5, 3.0], [0, -5.5]]
}
];
const layout = centerLayouts[baseSeed % centerLayouts.length];
layout.seats.forEach(([sx, sz]) => {
addWhiteSeatingSet(group, bx + sx, bz + sz, a);
});
layout.trees.forEach(([tx, tz]) => {
const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
trunk.position.set(bx + tx, 1.1, bz + tz);
const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
crown.position.set(bx + tx, 3.1, bz + tz);
group.add(trunk, crown);
});
}

<FollowUp>
תבדוק איך המרכז הפתוח עם 2 פינות הישיבה, העצים המרווחים וטקסטורת האבנים הקטנות נראה עכשיו — ואם מרכז הקניות סגור לשביעות רצונך, לאיזה מהאזורים הבאים נעבור (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
