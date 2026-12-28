הבהרתי משמעותית את כל הצבעים במתחם הקניות ב־js/regions/shoppingZone.js — גם את קירות החנויות (גוונים בהירים, רעננים ונעימים לעין במקום הצבעים הכהים והכבדים) וגם את שלטי החנויות (פסטל-עשיר בהיר עם טקסט כהה חד), תוך שמירה על הגגות האחידים בשחור-לבן ועל כל כללי השלטים.

מה שיניתי עכשיו?

• קירות חנויות בהירים ורעננים: החלפתי את הבורדו, הכחול והירוק הכהים בגוונים בהירים ומוארים (#fca5a5 ורוד-אלמוג בהיר, #93c5fd תכלת-שמיים, #6ee7b7 מנטה-רענן, #fdba74 אפרסק-חמים, #c4b5fd לבנדר בהיר, #fde047 צהוב-לימון רך).
• שלטי חנויות בהירים עם טקסט כהה ברור: כדי שגם השלטים יהיו בהירים וקריאים לחלוטין, נתתי להם רקעים בהירים ותואמים עם אותיות כהות (#1e293b), ומסגרות עדינות.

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

    ctx.fillStyle = '#f8fafc';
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

    ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
    if (theme.cladding === 'slats') {
        for (let x = 0; x < 256; x += 8) ctx.fillRect(x, 0, 2.5, 256);
    } else if (theme.cladding === 'blocks') {
        for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 2);
    } else {
        for (let y = 0; y < 256; y += 64) ctx.fillRect(0, y, 256, 1.5);
    }

    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 124, 256, 6);

    if (layout === 'frontSign' || layout === 'frontBlade') {
        drawMatchingOpening(ctx, 102, 168, 52, 88, '#334155');
    }

    if (layout === 'frontBlade' || layout === 'upper1') {
        drawMatchingOpening(ctx, 102, 42, 52, 54, '#334155');
    } else if (layout === 'upper2' || layout === 'both') {
        drawMatchingOpening(ctx, 42, 42, 50, 54, '#334155');
        drawMatchingOpening(ctx, 164, 42, 50, 54, '#334155');
    }

    if (layout === 'both') {
        drawMatchingOpening(ctx, 100, 162, 56, 60, '#334155');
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

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 492, 172);

    ctx.fillStyle = '#0f172a';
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

    // צבעים בהירים, רעננים ומוארים לחנויות
    const themes = [
        { cladding: 'stone',  wall: '#fca5a5' }, // אלמוג-ורדרד בהיר
        { cladding: 'slats',  wall: '#93c5fd' }, // תכלת בהיר
        { cladding: 'blocks', wall: '#6ee7b7' }, // מנטה-ירקרק בהיר
        { cladding: 'stone',  wall: '#fdba74' }, // אפרסק-כתמתם בהיר
        { cladding: 'slats',  wall: '#c4b5fd' }, // לבנדר בהיר
        { cladding: 'blocks', wall: '#fde047' }  // צהוב-שמש בהיר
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
        { label: 'BOUTIQUE', bg: '#fecaca', hex: 0xfecaca },
        { label: 'CAFE',     bg: '#bfdbfe', hex: 0xbfdbfe },
        { label: 'MARKET',   bg: '#a7f3d0', hex: 0xa7f3d0 },
        { label: 'STUDIO',   bg: '#fed7aa', hex: 0xfed7aa },
        { label: 'GALLERY',  bg: '#ddd6fe', hex: 0xddd6fe },
        { label: 'TECH',     bg: '#fef08a', hex: 0xfef08a }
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
        roofWhiteMat: markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 })),
        roofBlackMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.4 })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.85 })),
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
    const signIdx = (seed + 2) % a.signs.length;
    const signObj = a.signs[signIdx];
    const sz = d * 0.5;

    if (hasBladeSign) {
        const dir = (seed % 2) === 0 ? 1 : -1;
        const sx = cx + dir * (w * 0.5 - 0.85);
        const sy = 4.6;

        addPart(sg, a.unitBox, a.roofBlackMat, sx, sy, sz + 0.07, 0.14, 1.1, 0.14);
        addPart(sg, a.unitBox, a.roofBlackMat, sx, sy + 0.42, sz + 0.85, 0.08, 0.08, 1.5);
        addPart(sg, a.unitBox, a.roofBlackMat, sx, sy - 0.42, sz + 0.85, 0.08, 0.08, 1.5);

        const bladeMatsBox = [
            signObj.faceMat, signObj.faceMat,
            signObj.edgeMat, signObj.edgeMat,
            signObj.edgeMat, signObj.edgeMat
        ];
        addPart(sg, a.unitBox, bladeMatsBox, sx, sy, sz + 0.95, 0.14, 1.05, 1.85);
    } else {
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
        addPart(sg, a.unitBox, a.roofWhiteMat, 0, h + 0.3, 0, w + 0.5, 0.6, d + 0.5);
        addPart(sg, a.unitBox, buildBoxMaterials(theme, seed + 1, 'upper1'), 0, h + 2.3, -1.0, w - 4.5, 3.6, d - 3.5);
        addPart(sg, a.unitBox, a.roofBlackMat, 0, h + 4.3, -1.0, w - 4.0, 0.45, d - 3.0);
        addShopSigns(sg, 0, w, h, d, hasBladeSign, seed, a);
    } else if (variant === 1) {
        w = 16; h = 11.0; d = 15; maxH = 12.2;
        addPart(sg, a.unitBox, buildBoxMaterials(theme, seed, frontLayout), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.roofWhiteMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
        addPart(sg, a.unitBox, a.roofBlackMat, 0, h + 1.1, 0, w - 3.5, 0.9, d - 3.5);
        addShopSigns(sg, 0, w, h, d, hasBladeSign, seed, a);
    } else if (variant === 2) {
        w = 17; h = 11.8; d = 14.5; maxH = h;
        const mainCx = -2.2, mainW = 11.5;
        addPart(sg, a.unitBox, buildBoxMaterials(theme, seed, frontLayout), mainCx, h * 0.5, 0, mainW, h, d);
        addPart(sg, a.unitBox, a.roofWhiteMat, mainCx, h + 0.35, 0, mainW + 0.5, 0.7, d + 0.5);
        addPart(sg, a.unitBox, theme.plain, 5.8, 4.0, 0.5, 4.8, 8.0, 12.0);
        addPart(sg, a.unitBox, a.roofBlackMat, 5.8, 8.25, 0.5, 5.2, 0.45, 12.4);
        addShopSigns(sg, mainCx, mainW, h, d, hasBladeSign, seed, a);
    } else {
        w = 15.5; h = 10.2; d = 14.5; maxH = h;
        addPart(sg, a.unitBox, buildBoxMaterials(theme, seed, frontLayout), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.roofWhiteMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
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
    plaza.scale.set(63, 63, 1);
    plaza.rotation.x = -Math.PI / 2;
השתמש בקוד בזהירות.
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
תבדוק איך הצבעים הבהירים נראים עכשיו במרכז הקניות — ונעבור הלאה לאזור הבא מדרגה 3–4 (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
