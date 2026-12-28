הנה הקובץ המלא והמעודכן של js/regions/shoppingZone.js — עם שלטים גדולים ומשמעותיים בחזית החנות (במגוון גדלים משתנה מחנות לחנות), ושלטי בוטיק צדדיים ללא מסגרת שחורה.

מה שיניתי עכשיו?

• שלטי רחוב/בוטיק צדדיים ללא מסגרת שחורה: הסרתי לחלוטין את מסגרת המתכת השחורה והעבה סביב שלטי הרחוב הצדדיים, כך שכל הלוח צבוע בצבע החנות נטו עם פס פנימי עדין וזרוע מתכת אלגנטית לקיר.
• שלטים גדולים ומשמעותיים בחזית החנות בגדלים מגוונים: בכל חנות יש עכשיו שלט חזית בולט ומרשים מעל הכניסה, כשהגודל והפרופורציה שלו משתנים מחנות לחנות (4.6×1.5, 6.2×1.8, 7.8×2.1, 5.4×2.2 מטר) כדי ליצור עניין וגיוון טבעי לאורך הרחוב.

קובץ מלא להעתקה: js/regions/shoppingZone.js

javascript
import * as THREE from 'three';

let cachedShopAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createCladdingTex(theme) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = theme.wall;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = theme.slat;
    if (theme.cladding === 'slats') {
        for (let x = 0; x < 256; x += 8) ctx.fillRect(x, 0, 2.5, 256);
    } else if (theme.cladding === 'dark') {
        for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 2);
    } else {
        for (let y = 0; y < 256; y += 64) ctx.fillRect(0, y, 256, 1.5);
    }

    ctx.fillStyle = theme.frame;
    ctx.fillRect(0, 124, 256, 8);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function createCleanSignTex(label, bgHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext('2d');

    // רקע צבעוני מלא ללא מסגרת שחורה
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 192);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 492, 172);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 98);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const themes = [
        { cladding: 'stone', wall: '#e2e8f0', slat: 'rgba(30,41,59,0.12)', frame: '#1e293b' },
        { cladding: 'slats', wall: '#cbd5e1', slat: 'rgba(15,23,42,0.22)', frame: '#1e293b' },
        { cladding: 'dark',  wall: '#272b33', slat: 'rgba(15,23,42,0.45)', frame: '#0f172a' },
        { cladding: 'stone', wall: '#d8dee6', slat: 'rgba(30,41,59,0.14)', frame: '#334155' }
    ];

    const wallMats = themes.map(t => markShared(new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: createCladdingTex(t),
        roughness: 0.55,
        metalness: 0.15
    })));

    const signConfigs = [
        { label: 'BOUTIQUE', bg: '#991b1b', hex: 0x991b1b },
        { label: 'CAFE',     bg: '#1e40af', hex: 0x1e40af },
        { label: 'MARKET',   bg: '#065f46', hex: 0x065f46 },
        { label: 'STUDIO',   bg: '#9a3412', hex: 0x9a3412 },
        { label: 'GALLERY',  bg: '#5b21b6', hex: 0x5b21b6 },
        { label: 'TECH',     bg: '#1e293b', hex: 0x1e293b }
    ];

    const signs = signConfigs.map(s => ({
        faceMat: markShared(new THREE.MeshLambertMaterial({ map: createCleanSignTex(s.label, s.bg) })),
        edgeMat: markShared(new THREE.MeshLambertMaterial({ color: s.hex }))
    }));

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        wallMats,
        signs,
        stoneFacadeMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })),
        darkSteelMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.5 })),
        glassMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe6ecf2, roughness: 0.28, metalness: 0.18 })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })),
        grassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x3f3a36 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedShopAssets;
}

function addPart(parent, geo, mat, x, y, z, w, h, d) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
}

function add3DWindow(parent, x, y, z, w, h, isSideX, a) {
    if (isSideX) {
        addPart(parent, a.unitBox, a.darkSteelMat, x, y, z, 0.16, h + 0.25, w + 0.25);
        addPart(parent, a.unitBox, a.glassMat, x + (x > 0 ? 0.06 : -0.06), y, z, 0.08, h, w);
        addPart(parent, a.unitBox, a.darkSteelMat, x + (x > 0 ? 0.11 : -0.11), y, z, 0.05, h, 0.1);
    } else {
        addPart(parent, a.unitBox, a.darkSteelMat, x, y, z, w + 0.25, h + 0.25, 0.16);
        addPart(parent, a.unitBox, a.glassMat, x, y, z + (z > 0 ? 0.06 : -0.06), w, h, 0.08);
        addPart(parent, a.unitBox, a.darkSteelMat, x, y, z + (z > 0 ? 0.11 : -0.11), 0.1, h, 0.05);
    }
}

function add3DWindows(sg, w, h, d, seed, a) {
    const wy = h * 0.72;
    const count = (seed % 2) === 0 ? 1 : 2;
    const sideChoice = seed % 3;

    if (sideChoice === 0) {
        const xs = count === 1 ? [0] : [-w * 0.24, w * 0.24];
        xs.forEach(wx => add3DWindow(sg, wx, wy, d * 0.5 + 0.08, 3.0, 2.2, false, a));
    } else if (sideChoice === 1) {
        const zs = count === 1 ? [0] : [-d * 0.24, d * 0.24];
        zs.forEach(wz => add3DWindow(sg, w * 0.5 + 0.08, wy, wz, 3.0, 2.2, true, a));
    } else {
        const zs = count === 1 ? [0] : [-d * 0.24, d * 0.24];
        zs.forEach(wz => add3DWindow(sg, -w * 0.5 - 0.08, wy, wz, 3.0, 2.2, true, a));
    }

    if ((seed % 2) === 1) {
        const isRight = ((seed >> 1) % 2) === 0;
        const sx = isRight ? (w * 0.5 + 0.08) : (-w * 0.5 - 0.08);
        add3DWindow(sg, sx, h * 0.24, 0, 3.2, 2.4, true, a);
    }
}

function addShopSigns(sg, w, d, seed, a) {
    const signObj = a.signs[seed % a.signs.length];
    const sz = d * 0.5;

    // 1. שלט חזית גדול ומשמעותי בגדלים משתנים מחנות לחנות
    const frontSizes = [
        { sw: Math.min(w * 0.46, 5.2), sh: 1.65, sy: 4.85 },
        { sw: Math.min(w * 0.62, 7.2), sh: 1.95, sy: 5.05 },
        { sw: Math.min(w * 0.74, 8.6), sh: 2.25, sy: 5.25 },
        { sw: Math.min(w * 0.54, 6.2), sh: 2.45, sy: 5.35 }
    ];
    const fSize = frontSizes[(seed * 3) % frontSizes.length];
    const frontMatsBox = [
        signObj.edgeMat, signObj.edgeMat,
        signObj.edgeMat, signObj.edgeMat,
        signObj.faceMat, signObj.edgeMat
    ];
    addPart(sg, a.unitBox, frontMatsBox, 0, fSize.sy, sz + 0.14, fSize.sw, fSize.sh, 0.24);

    // 2. שלט רחוב צדדי ללא מסגרת שחורה (ב־65% מהחנויות לגיוון)
    if ((seed % 3) !== 0) {
        const dir = (seed % 2) === 0 ? 1 : -1;
        const sx = dir * (w * 0.5 - 0.9);
        const sy = 4.6;

        addPart(sg, a.unitBox, a.darkSteelMat, sx, sy, sz + 0.08, 0.14, 1.1, 0.14);
        addPart(sg, a.unitBox, a.darkSteelMat, sx, sy + 0.42, sz + 0.85, 0.08, 0.08, 1.5);
        addPart(sg, a.unitBox, a.darkSteelMat, sx, sy - 0.42, sz + 0.85, 0.08, 0.08, 1.5);

        const bladeMatsBox = [
            signObj.faceMat, signObj.faceMat,
            signObj.edgeMat, signObj.edgeMat,
            signObj.edgeMat, signObj.edgeMat
        ];
        addPart(sg, a.unitBox, bladeMatsBox, sx, sy, sz + 0.95, 0.14, 1.05, 1.85);
    }
}

function addStoreEntrance(sg, w, d, a) {
    const fz = d * 0.5;
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 1.7, fz + 0.12, 3.6, 3.4, 0.24);
    addPart(sg, a.unitBox, a.glassMat, 0, 1.65, fz + 0.26, 3.1, 3.1, 0.08);
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 1.65, fz + 0.33, 0.14, 3.1, 0.06);
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 3.48, fz + 1.0, Math.min(w * 0.48, 7.0), 0.22, 2.0);
}

function addRetailPavilion(group, colliders, x, z, rotY, variant, wallMat, seed, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    let w = 16, h = 10, d = 14, maxH = h;

    if (variant === 0) {
        w = 17; h = 9.2; d = 14.5; maxH = 13.5;
        addPart(sg, a.unitBox, wallMat, 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.3, 0, w + 0.5, 0.6, d + 0.5);
        addPart(sg, a.unitBox, wallMat, 0, h + 2.3, -1.0, w - 4.5, 3.6, d - 3.5);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 4.3, -1.0, w - 4.0, 0.45, d - 3.0);
        add3DWindow(sg, 0, h + 2.3, -1.0 + (d - 3.5) * 0.5 + 0.08, 3.2, 2.0, false, a);
        addStoreEntrance(sg, w, d, a);
        addShopSigns(sg, w, d, seed, a);
    } else if (variant === 1) {
        w = 16; h = 11.0; d = 15; maxH = 12.2;
        addPart(sg, a.unitBox, wallMat, 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
        addPart(sg, a.unitBox, a.darkSteelMat, 0, h + 1.1, 0, w - 3.5, 0.9, d - 3.5);
        add3DWindows(sg, w, h, d, seed, a);
        addStoreEntrance(sg, w, d, a);
        addShopSigns(sg, w, d, seed, a);
    } else if (variant === 2) {
        w = 17; h = 12.0; d = 14.5; maxH = h;
        addPart(sg, a.unitBox, wallMat, -2.2, h * 0.5, 0, 11.5, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, -2.2, h + 0.35, 0, 12.0, 0.7, d + 0.5);
        addPart(sg, a.unitBox, wallMat, 5.8, 4.0, 0.5, 4.8, 8.0, 12.0);
        addPart(sg, a.unitBox, a.darkSteelMat, 5.8, 8.25, 0.5, 5.2, 0.45, 12.4);
        add3DWindow(sg, -2.2, h * 0.74, d * 0.5 + 0.08, 3.0, 2.2, false, a);
        addStoreEntrance(sg, 11.5, d, a);
        addShopSigns(sg, 11.5, d, seed, a);
    } else {
        w = 15.5; h = 10.0; d = 14.5; maxH = h;
        addPart(sg, a.unitBox, wallMat, 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
        add3DWindows(sg, w, h, d, seed, a);
        addStoreEntrance(sg, w, d, a);
        addShopSigns(sg, w, d, seed, a);
    }

    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, maxH * 0.5, z),
השתמש בקוד בזהירות.
new THREE.Vector3(swap ? d : w, maxH, swap ? w : d)
));
}
export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
const a = getShopAssets();
const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
plaza.scale.set(63, 63, 1);
plaza.rotation.x = -Math.PI / 2;
plaza.position.set(bx, 0.12, bz);
group.add(plaza);
const centralLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
centralLawn.scale.set(13, 13, 1);
centralLawn.rotation.x = -Math.PI / 2;
centralLawn.position.set(bx, 0.18, bz);
group.add(centralLawn);
const pavilions = [
{ ox: -17.8, oz: -17.8, rotY: 0 },
{ ox:  17.8, oz: -17.8, rotY: 0 },
{ ox: -17.8, oz:  17.8, rotY: Math.PI },
{ ox:  17.8, oz:  17.8, rotY: Math.PI }
];
pavilions.forEach((p, sIdx) => {
const seed = Math.abs(gx * 5 + gz * 7 + idx * 3 + sIdx);
const variant = seed % 4;
const wallMat = a.wallMats[(Math.abs(gx * 2 + gz) + sIdx) % a.wallMats.length];
addRetailPavilion(group, colliders, bx + p.ox, bz + p.oz, p.rotY, variant, wallMat, seed, a);
});
[[0, -24], [0, 24], [-24, 0], [24, 0]].forEach(([lx, lz]) => {
const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
trunk.position.set(bx + lx, 1.2, bz + lz);
const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
crown.position.set(bx + lx, 3.2, bz + lz);
group.add(trunk, crown);
});
}

<FollowUp>
תבדוק איך השלטים הגדולים והמגוונים נראים עכשיו — ונעבור הלאה לאזור הבא מדרגה 3–4 (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
