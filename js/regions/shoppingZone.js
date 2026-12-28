הגדרתי גוון שולט ואחיד לכל מרכז הקניות (אבן חול-טרוורטין זהובה-אפרפרה חמה — לא לבן ולא שחור) והגדלתי משמעותית את שלטי החזית ב־js/regions/shoppingZone.js:

מה שיניתי עכשיו?

• גוון שולט ומובחן לכל מרכז הקניות (לא לבן ולא שחור): נתתי לכל מבני הקניות משפחת גוונים אחידה ויוקרתית של אבן חול-טרוורטין חמה (#c9b79c, #bfa98a, #b59e7e, #d2c2a8 — בדיוק כמו שלכל אזור במפה יש אופי צבע ברור משלו, כמו הכחול של ההייטק או החול-אבן של העיר העתיקה).
• שלטי חזית ענקיים ובולטים במיוחד: הגדלתי את שלטי החזית כך שיתפסו נתח מרכזי ומרשים מחזית החנות (רוחב של 7.5 עד 12.5 מטר וגובה 2.4 עד 3.3 מטר, עם טקסט חד ובולט), כשהם עדיין ממוקמים ברווח בטוח מעל הדלת ומתחת לשפת הגג.

קובץ מלא להעתקה: js/regions/shoppingZone.js

javascript
import * as THREE from 'three';

let cachedShopAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function drawMatchingOpening(ctx, x, y, w, h, frameHex) {
    ctx.fillStyle = frameHex;
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);

    ctx.fillStyle = '#e6ecf2';
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = frameHex;
    ctx.fillRect(x + w * 0.5 - 1.5, y, 3, h);
}

function createFacadeTex(theme, layout) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = theme.wall;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = theme.slat;
    if (theme.cladding === 'slats') {
        for (let x = 0; x < 256; x += 8) ctx.fillRect(x, 0, 2.5, 256);
    } else if (theme.cladding === 'blocks') {
        for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 2);
    } else {
        for (let y = 0; y < 256; y += 64) ctx.fillRect(0, y, 256, 1.5);
    }

    ctx.fillStyle = theme.frame;
    ctx.fillRect(0, 124, 256, 8);

    if (layout === 'frontSign' || layout === 'frontBlade') {
        drawMatchingOpening(ctx, 102, 168, 52, 88, theme.frame);
    }

    if (layout === 'frontBlade' || layout === 'upper1') {
        drawMatchingOpening(ctx, 102, 42, 52, 54, theme.frame);
    } else if (layout === 'upper2' || layout === 'both') {
        drawMatchingOpening(ctx, 42, 42, 50, 54, theme.frame);
        drawMatchingOpening(ctx, 164, 42, 50, 54, theme.frame);
    }

    if (layout === 'both') {
        drawMatchingOpening(ctx, 100, 162, 56, 60, theme.frame);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function createCleanSignTex(label, bgHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 192);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 492, 172);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 74px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 98);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    // גוון שולט ואחיד לכל מרכז הקניות: אבן חול-טרוורטין חמה (לא לבן ולא שחור)
    const themes = [
        { cladding: 'stone',  wall: '#c9b79c', slat: 'rgba(68,51,34,0.16)', frame: '#3e3226' },
        { cladding: 'slats',  wall: '#bfa98a', slat: 'rgba(68,51,34,0.24)', frame: '#3e3226' },
        { cladding: 'blocks', wall: '#b59e7e', slat: 'rgba(68,51,34,0.20)', frame: '#33281e' },
        { cladding: 'stone',  wall: '#d2c2a8', slat: 'rgba(68,51,34,0.14)', frame: '#4a3c2e' }
    ];

    const layouts = ['plain', 'frontSign', 'frontBlade', 'upper1', 'upper2', 'both'];
    const themeSets = themes.map(t => {
        const set = {};
        layouts.forEach(l => {
            set[l] = markShared(new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: createFacadeTex(t, l),
                roughness: 0.55,
                metalness: 0.08
            }));
        });
        return set;
    });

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

        themeSets,
        signs,
        trimStoneMat: markShared(new THREE.MeshStandardMaterial({ color: 0xdfd3c0, roughness: 0.6 })),
        darkBronzeMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3e3226, roughness: 0.5, metalness: 0.35 })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })),
        grassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x3f3a36 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedShopAssets;
}

function buildBoxMaterials(theme, seed, frontLayout) {
    const sidePool = ['plain', 'upper1', 'plain', 'upper2', 'both', 'plain'];
    const s = Math.abs(Math.floor(seed));
    const rightMat = theme[sidePool[s % sidePool.length]];
    const leftMat  = theme[sidePool[(s + 2) % sidePool.length]];
    const backMat  = theme[sidePool[(s + 4) % sidePool.length]];
    const frontMat = theme[frontLayout];
    return [rightMat, leftMat, theme.plain, theme.plain, frontMat, backMat];
}

function addPart(parent, geo, mat, x, y, z, w, h, d) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
}

function addShopSigns(sg, cx, w, h, d, hasBladeSign, seed, a) {
    const signObj = a.signs[seed % a.signs.length];
    const sz = d * 0.5;

    if (hasBladeSign) {
        const dir = (seed % 2) === 0 ? 1 : -1;
        const sx = cx + dir * (w * 0.5 - 0.85);
        const sy = 4.6;

        addPart(sg, a.unitBox, a.darkBronzeMat, sx, sy, sz + 0.07, 0.14, 1.1, 0.14);
        addPart(sg, a.unitBox, a.darkBronzeMat, sx, sy + 0.42, sz + 0.85, 0.08, 0.08, 1.5);
        addPart(sg, a.unitBox, a.darkBronzeMat, sx, sy - 0.42, sz + 0.85, 0.08, 0.08, 1.5);

        const bladeMatsBox = [
            signObj.faceMat, signObj.faceMat,
            signObj.edgeMat, signObj.edgeMat,
            signObj.edgeMat, signObj.edgeMat
        ];
        addPart(sg, a.unitBox, bladeMatsBox, sx, sy, sz + 0.95, 0.14, 1.05, 1.85);
    } else {
        // שלטי חזית ענקיים במגוון גדלים, צמודים לקיר וברווח בטוח מעל הדלת ומתחת לגג
        const frontSizes = [
            { sw: Math.min(w * 0.68, 8.2),  sh: 2.35 },
            { sw: Math.min(w * 0.80, 10.5), sh: 2.85 },
            { sw: Math.min(w * 0.88, 12.2), sh: 3.25 },
            { sw: Math.min(w * 0.74, 9.2),  sh: 3.10 }
        ];
        const fSize = frontSizes[(seed * 3) % frontSizes.length];
        const doorTop = h * 0.35;
        const maxTop = h - 0.45;
        const availH = Math.max(1.8, maxTop - (doorTop + 0.55));
        const finalH = Math.min(fSize.sh, availH);
        const sy = doorTop + 0.55 + finalH * 0.5;

        const frontMatsBox = [
            signObj.edgeMat, signObj.edgeMat,
            signObj.edgeMat, signObj.edgeMat,
            signObj.faceMat, signObj.edgeMat
        ];
        addPart(sg, a.unitBox, frontMatsBox, cx, sy, sz + 0.07, fSize.sw, finalH, 0.14);
    }
}

function addRetailPavilion(group, colliders, x, z, rotY, variant, theme, seed, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    let w = 16, h = 10, d = 14, maxH = h;
    const hasBladeSign = (seed % 2) === 0;
    const frontLayout = hasBladeSign ? 'frontBlade' : 'frontSign';

    if (variant === 0) {
        w = 17; h = 9.6; d = 14.5; maxH = 13.8;
        addPart(sg, a.unitBox, buildBoxMaterials(theme, seed, frontLayout), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.trimStoneMat, 0, h + 0.3, 0, w + 0.5, 0.6, d + 0.5);
        addPart(sg, a.unitBox, buildBoxMaterials(theme, seed + 1, 'upper1'), 0, h + 2.3, -1.0, w - 4.5, 3.6, d - 3.5);
        addPart(sg, a.unitBox, a.trimStoneMat, 0, h + 4.3, -1.0, w - 4.0, 0.45, d - 3.0);
        addShopSigns(sg, 0, w, h, d, hasBladeSign, seed, a);
    } else if (variant === 1) {
        w = 16; h = 11.0; d = 15; maxH = 12.2;
        addPart(sg, a.unitBox, buildBoxMaterials(theme, seed, frontLayout), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.trimStoneMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
        addPart(sg, a.unitBox, a.darkBronzeMat, 0, h + 1.1, 0, w - 3.5, 0.9, d - 3.5);
        addShopSigns(sg, 0, w, h, d, hasBladeSign, seed, a);
    } else if (variant === 2) {
        w = 17; h = 11.8; d = 14.5; maxH = h;
        const mainCx = -2.2, mainW = 11.5;
        addPart(sg, a.unitBox, buildBoxMaterials(theme, seed, frontLayout), mainCx, h * 0.5, 0, mainW, h, d);
        addPart(sg, a.unitBox, a.trimStoneMat, mainCx, h + 0.35, 0, mainW + 0.5, 0.7, d + 0.5);
        addPart(sg, a.unitBox, theme.plain, 5.8, 4.0, 0.5, 4.8, 8.0, 12.0);
        addPart(sg, a.unitBox, a.darkBronzeMat, 5.8, 8.25, 0.5, 5.2, 0.45, 12.4);
        addShopSigns(sg, mainCx, mainW, h, d, hasBladeSign, seed, a);
    } else {
        w = 15.5; h = 10.2; d = 14.5; maxH = h;
        addPart(sg, a.unitBox, buildBoxMaterials(theme, seed, frontLayout), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.trimStoneMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
        addShopSigns(sg, 0, w, h, d, hasBladeSign, seed, a);
    }

    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, maxH * 0.5, z),
        new THREE.Vector3(swap ? d : w, maxH, swap ? w : d)
    ));
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
השתמש בקוד בזהירות.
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
const theme = a.themeSets[(Math.abs(gx * 2 + gz) + sIdx) % a.themeSets.length];
addRetailPavilion(group, colliders, bx + p.ox, bz + p.oz, p.rotY, variant, theme, seed, a);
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
תבדוק איך הגוון השולט ושלטי החזית הענקיים נראים עכשיו — ונעבור הלאה לאזור הבא מדרגה 3–4 שתרצה לשדרג (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
