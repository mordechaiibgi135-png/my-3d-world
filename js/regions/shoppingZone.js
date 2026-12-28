תיקנתי את חיבור שלטי הרחוב לקיר והחזרתי לחלונות ולדלתות מראה של זכוכית אמיתית ב־js/regions/shoppingZone.js (כולל תיקון סוף הקובץ כדי שכל 4 העצים יופיעו תמיד).

מה שיניתי עכשיו?

• שלטי רחוב מחוברים פיזית לקיר (ללא ריחוף וללא ריצוד): פלטת הבסיס של השלט חודרת מעט לתוך הקיר (sz + 0.02, עומק 0.12) כך שהיא מעוגנת אליו ב־100% בלי רווח באוויר ובלי חפיפת מישורים, ושתי הזרועות מחברות ישירות מתוך הפלטה אל לוח השלט.
• חלונות ודלתות זכוכית אמיתיים: החלפתי את המילוי השטוח בזכוכית אדריכלית עם גרדיאנט כחול-אפרפר והשתקפות אלכסונית רכה (באותו סגנון אלגנטי), כך שהחלונות והדלתות נראים כמו זכוכית אמיתית.

קובץ מלא להעתקה: js/regions/shoppingZone.js

javascript
import * as THREE from 'three';

let cachedShopAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function drawGlassOpening(ctx, x, y, w, h, frameHex) {
    ctx.fillStyle = frameHex;
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);

    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#5a7a99');
    grad.addColorStop(0.5, '#88a8c7');
    grad.addColorStop(1, '#4a6885');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // השתקפות זכוכית אלכסונית עדינה
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.14, y);
    ctx.lineTo(x + w * 0.44, y);
    ctx.lineTo(x + w * 0.22, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();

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
    ctx.fillRect(0, 124, 256, 7);

    if (layout === 'frontSign' || layout === 'frontBlade') {
        drawGlassOpening(ctx, 102, 168, 52, 88, theme.frame);
    }

    if (layout === 'frontBlade' || layout === 'upper1') {
        drawGlassOpening(ctx, 102, 42, 52, 54, theme.frame);
    } else if (layout === 'upper2' || layout === 'both') {
        drawGlassOpening(ctx, 42, 42, 50, 54, theme.frame);
        drawGlassOpening(ctx, 164, 42, 50, 54, theme.frame);
    }

    if (layout === 'both') {
        drawGlassOpening(ctx, 100, 162, 56, 60, theme.frame);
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

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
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

    const configs = [
        { cladding: 'stone',  wall: '#f8fafc', slat: 'rgba(15,23,42,0.08)', frame: '#0f172a', label: 'BOUTIQUE', signBg: '#991b1b', signHex: 0x991b1b },
        { cladding: 'slats',  wall: '#1e293b', slat: 'rgba(255,255,255,0.08)', frame: '#0f172a', label: 'CAFE',     signBg: '#1e40af', signHex: 0x1e40af },
        { cladding: 'blocks', wall: '#e2e8f0', slat: 'rgba(15,23,42,0.12)', frame: '#1e293b', label: 'MARKET',   signBg: '#065f46', signHex: 0x065f46 },
        { cladding: 'slats',  wall: '#334155', slat: 'rgba(255,255,255,0.07)', frame: '#0f172a', label: 'STUDIO',   signBg: '#9a3412', signHex: 0x9a3412 },
        { cladding: 'stone',  wall: '#f1f5f9', slat: 'rgba(15,23,42,0.10)', frame: '#1e293b', label: 'GALLERY',  signBg: '#5b21b6', signHex: 0x5b21b6 },
        { cladding: 'blocks', wall: '#0f172a', slat: 'rgba(255,255,255,0.09)', frame: '#020617', label: 'TECH',     signBg: '#b45309', signHex: 0xb45309 }
    ];

    const layouts = ['plain', 'frontSign', 'frontBlade', 'upper1', 'upper2', 'both'];
    const themeSets = configs.map(t => {
        const set = {
            sign: {
                faceMat: markShared(new THREE.MeshLambertMaterial({ map: createCleanSignTex(t.label, t.signBg) })),
                edgeMat: markShared(new THREE.MeshLambertMaterial({ color: t.signHex }))
            }
        };
        layouts.forEach(l => {
            set[l] = markShared(new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: createFacadeTex(t, l),
                roughness: 0.45,
                metalness: 0.15
            }));
        });
        return set;
    });

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        themeSets,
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

function addShopSigns(sg, cx, w, h, d, hasBladeSign, theme, seed, a) {
    const signObj = theme.sign;
    const sz = d * 0.5;
    const safeSeed = Math.abs(Math.floor(seed));

    if (hasBladeSign) {
        const dir = (safeSeed % 2) === 0 ? 1 : -1;
        const sx = cx + dir * (w * 0.5 - 0.85);
        const sy = 4.6;

        // פלטת עיגון חודרת לקיר (sz+0.02, עומק 0.12) + זרועות שנכנסות לתוך הפלטה ולוח השלט
        addPart(sg, a.unitBox, a.roofBlackMat, sx, sy, sz + 0.02, 0.18, 1.15, 0.12);
        addPart(sg, a.unitBox, a.roofBlackMat, sx, sy + 0.42, sz + 0.55, 0.08, 0.08, 1.0);
        addPart(sg, a.unitBox, a.roofBlackMat, sx, sy - 0.42, sz + 0.55, 0.08, 0.08, 1.0);

        const bladeMatsBox = [
            signObj.faceMat, signObj.faceMat,
            signObj.edgeMat, signObj.edgeMat,
            signObj.edgeMat, signObj.edgeMat
        ];
        addPart(sg, a.unitBox, bladeMatsBox, sx, sy, sz + 0.98, 0.14, 1.05, 1.76);
    } else {
        const frontSizes = [
            { sw: Math.min(w * 0.68, 8.2),  sh: 2.35 },
            { sw: Math.min(w * 0.80, 10.5), sh: 2.85 },
            { sw: Math.min(w * 0.88, 12.2), sh: 3.25 },
            { sw: Math.min(w * 0.74, 9.2),  sh: 3.10 }
        ];
        const fSize = frontSizes[(safeSeed * 3) % frontSizes.length];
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
        addPart(sg, a.unitBox, frontMatsBox, cx, sy, sz + 0.06, fSize.sw, finalH, 0.14);
    }
}

function addRetailPavilion(group, colliders, x, z, rotY, variant, theme, seed, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    let w = 16, h = 10, d = 14, maxH = h;
    const safeSeed = Math.abs(Math.floor(seed));
    const hasBladeSign = (safeSeed % 2) === 0;
    const frontLayout = hasBladeSign ? 'frontBlade' : 'frontSign';

    if (variant === 0) {
        w = 17; h = 9.6; d = 14.5; maxH = 13.8;
        addPart(sg, a.unitBox, buildBoxMaterials(theme, safeSeed, frontLayout), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.roofWhiteMat, 0, h + 0.3, 0, w + 0.5, 0.6, d + 0.5);
        addPart(sg, a.unitBox, buildBoxMaterials(theme, safeSeed + 1, 'upper1'), 0, h + 2.3, -1.0, w - 4.5, 3.6, d - 3.5);
        addPart(sg, a.unitBox, a.roofBlackMat, 0, h + 4.3, -1.0, w - 4.0, 0.45, d - 3.0);
        addShopSigns(sg, 0, w, h, d, hasBladeSign, theme, safeSeed, a);
    } else if (variant === 1) {
        w = 16; h = 11.0; d = 15; maxH = 12.2;
        addPart(sg, a.unitBox, buildBoxMaterials(theme, safeSeed, frontLayout), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.roofWhiteMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
        addPart(sg, a.unitBox, a.roofBlackMat, 0, h + 1.1, 0, w - 3.5, 0.9, d - 3.5);
        addShopSigns(sg, 0, w, h, d, hasBladeSign, theme, safeSeed, a);
    } else if (variant === 2) {
        w = 17; h = 11.8; d = 14.5; maxH = h;
        const mainCx = -2.2, mainW = 11.5;
        addPart(sg, a.unitBox, buildBoxMaterials(theme, safeSeed, frontLayout), mainCx, h * 0.5, 0, mainW, h, d);
        addPart(sg, a.unitBox, a.roofWhiteMat, mainCx, h + 0.35, 0, mainW + 0.5, 0.7, d + 0.5);
        addPart(sg, a.unitBox, theme.plain, 5.8, 4.0, 0.5, 4.8, 8.0, 12.0);
        addPart(sg, a.unitBox, a.roofBlackMat, 5.8, 8.25, 0.5, 5.2, 0.45, 12.4);
        addShopSigns(sg, mainCx, mainW, h, d, hasBladeSign, theme, safeSeed, a);
    } else {
        w = 15.5; h = 10.2; d = 14.5; maxH = h;
השתמש בקוד בזהירות.
addPart(sg, a.unitBox, buildBoxMaterials(theme, safeSeed, frontLayout), 0, h * 0.5, 0, w, h, d);
addPart(sg, a.unitBox, a.roofWhiteMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
addShopSigns(sg, 0, w, h, d, hasBladeSign, theme, safeSeed, a);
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
const treeCoords = [[0, -24], [0, 24], [-24, 0], [24, 0]];
treeCoords.forEach(([lx, lz]) => {
const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
trunk.position.set(bx + lx, 1.2, bz + lz);
const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
crown.position.set(bx + lx, 3.2, bz + lz);
group.add(trunk, crown);
});
}

<FollowUp>
אם מרכז הקניות סגור לשביעות רצונך, לאיזה מהאזורים הבאים נעבור (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
