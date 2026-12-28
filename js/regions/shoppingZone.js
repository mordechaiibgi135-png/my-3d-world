הפכתי את js/regions/shoppingZone.js למתחם מסחרי ריאליסטי בסגנון מרכזי קניות פתוחים (כמו ביג / מתחמי קניות מודרניים בישראל) — במקום מבני קרטון עם סוככי בד ועצים.

מה הופך את המראה החדש להרבה יותר ריאליסטי?

• טקסטורות ריאליסטיות עם עומק (ולא צבע שטוח):
	• אבן ירושלמית / לוחות טרוורטין (createStoneFacadeTex): חלוקה אמיתית ללוחות אבן בגוונים משתנים מעט עם פוגות כהות, ולא מלבן בצבע אחיד.
	• חלונות ראווה זכוכית משתקפת (createGlassShowcaseTex): חלונות כהים עם השתקפות שמיים אלכסונית ועומק פנימי של חנות (מדפים ותאורה חמה מרומזת), כמו בחנויות אמיתיות.
	• ריצוף אספלט ומדרכות אבן משתלבת אמיתית (createAsphaltTex + createInterlockTex): במקום משטח בז' אחיד, מדרכות ברוחב 7.5 מטר צמודות לחנויות עם אבני שפה, ושדרת רחוב/חניה מאספלט כהה עם סימוני תאי חניה לבנים במרכז.
• ארכיטקטורה מסחרית ריאליסטית:
	• 4 חנויות עצמאיות גדולות (1 בכל רבע) עם חיפוי אבן, עמודי בטון/פלדה מחופים בין הוויטרינות, גגון בטון/אלומיניום שטוח וריאליסטי (במקום סוכך בד משופע), ויחידות מיזוג אוויר (HVAC) על הגג.
	• שלטי חנות מוארים עם פס LED עליון וטיפוגרפיה נקייה (SUPER-PHARM, CASTRO, AROMA, FOX HOME, ZARA, I-DIGITAL).
	• בלי עצים ובלי מסגרות סביב המשבצת: רציפות מלאה של 75×75 מטר שמתחברת טבעית למשבצות הסמוכות.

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

function createAsphaltTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#333840';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1800; i++) {
        const x = (i * 73) % size;
        const y = (i * 137) % size;
        ctx.fillStyle = (i % 2 === 0) ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 12);
    tex.anisotropy = 8;
    return tex;
}

function createInterlockTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    const shades = ['#b8bec7', '#aeb5bf', '#c2c7d0', '#a4acb7'];
    for (let y = 0; y < size; y += tile) {
        const shift = ((y / tile) % 2) * (tile * 0.5);
        for (let x = -tile; x < size + tile; x += tile) {
            ctx.fillStyle = shades[((x + y) / tile + 8) % shades.length];
            ctx.fillRect(x + shift + 1.5, y + 1.5, tile - 3, tile - 3);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 4);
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
            ctx.fillRect(col * w + offset + 1.5, r * h + 1.5, w - 3, h - 3);
            ctx.fillStyle = ((r + col) % 2 === 0) ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
            ctx.fillRect(col * w + offset + 1.5, r * h + 1.5, w - 3, h - 3);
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

    // עומק פנימי כהה של חנות + תאורה חמימה עדינה
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#16202c');
    bg.addColorStop(0.65, '#243447');
    bg.addColorStop(1, '#3b332b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    // מדפים מרומזים בתוך החנות
    ctx.fillStyle = 'rgba(255, 236, 179, 0.14)';
    ctx.fillRect(18, 70, 220, 6);
    ctx.fillRect(18, 135, 220, 6);
    ctx.fillRect(18, 195, 220, 6);

    // השתקפות זכוכית ריאליסטית אלכסונית
    ctx.fillStyle = 'rgba(219, 234, 254, 0.16)';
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

function createRealisticSignTex(label, bgHex, accentHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);

    // פס תאורת לד דק בחלק העליון של השלט
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 512, 10);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 70);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const stoneLightMat = markShared(new THREE.MeshStandardMaterial({
        map: createStoneFacadeTex('#e5dec9', '#b8b09c', 4, 8),
        roughness: 0.78
    }));
    const stoneWarmMat = markShared(new THREE.MeshStandardMaterial({
        map: createStoneFacadeTex('#d6cbb5', '#a69b87', 4, 8),
        roughness: 0.8
    }));
    const concreteMat = markShared(new THREE.MeshStandardMaterial({
        map: createStoneFacadeTex('#9aa2ad', '#6b7280', 3, 6),
        roughness: 0.7
    }));

    const brands = [
        { label: 'SUPER-PHARM', bg: '#1e293b', accent: '#38bdf8' },
        { label: 'AROMA ESPRESSO', bg: '#1c1917', accent: '#ef4444' },
        { label: 'CASTRO', bg: '#18181b', accent: '#e4e4e7' },
        { label: 'FOX HOME', bg: '#27272a', accent: '#f59e0b' },
        { label: 'I-DIGITAL', bg: '#0f172a', accent: '#60a5fa' },
        { label: 'ZARA', bg: '#111827', accent: '#d1d5db' }
    ];

    const brandSigns = brands.map(b =>
        markShared(new THREE.MeshBasicMaterial({ map: createRealisticSignTex(b.label, b.bg, b.accent) }))
    );

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),

        asphaltMat: markShared(new THREE.MeshStandardMaterial({ map: createAsphaltTex(), roughness: 0.92 })),
        sidewalkMat: markShared(new THREE.MeshStandardMaterial({ map: createInterlockTex(), roughness: 0.85 })),
        curbMat: markShared(new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.8 })),
        linePaintMat: markShared(new THREE.MeshBasicMaterial({ color: 0xe5e7eb })),

        stoneLightMat,
        stoneWarmMat,
        concreteMat,
        alucobondDarkMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.38, metalness: 0.55 })),
        alucobondSilverMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.6 })),
        showcaseMat: markShared(new THREE.MeshStandardMaterial({
            map: createGlassShowcaseTex(),
            roughness: 0.14,
            metalness: 0.7
        })),
        roofGravelMat: markShared(new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.95 })),
        hvacMat: markShared(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.5, metalness: 0.4 })),
        brandSigns
    };

    return cachedShopAssets;
}

function addRealisticStore(group, colliders, x, z, rotY, variant, wallMat, signMat, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    // 4 גדלים ופרופורציות ריאליסטיות לחנויות במרכז מסחרי (1 בכל רבע)
    const specs = [
        { w: 23.0, h: 7.6, d: 15.0, hasSecondFloor: true  }, // חנות עוגן דו-קומתית
        { w: 20.5, h: 6.4, d: 14.0, hasSecondFloor: false }, // חנות רחבה
        { w: 21.5, h: 6.8, d: 14.5, hasSecondFloor: false }, // חנות מרכזית
        { w: 19.0, h: 6.2, d: 14.0, hasSecondFloor: false }  // חנות בוטיק
    ][variant % 4];

    const { w, h, d, hasSecondFloor } = specs;
    const fz = d * 0.5;
    let totalH = h + 0.4;

    // 1. גוף הבניין בחיפוי אבן/בטון ריאליסטי + מסד כהה וקרניז גג
    addPart(sg, a.unitBox, a.alucobondDarkMat, 0, 0.2, 0, w + 0.16, 0.4, d + 0.16);
    addPart(sg, a.unitBox, wallMat, 0, h * 0.5, 0, w, h, d);
    addPart(sg, a.unitBox, a.alucobondDarkMat, 0, h + 0.22, 0, w + 0.45, 0.44, d + 0.45);
    addPart(sg, a.unitBox, a.roofGravelMat, 0, h + 0.46, 0, w - 0.3, 0.08, d - 0.3);

    // 2. קומה שנייה נסוגה לחנות העוגן + יחידות מיזוג על הגג לריאליזם
    if (hasSecondFloor) {
        const h2 = 3.6, w2 = w * 0.62, d2 = d * 0.65;
        addPart(sg, a.unitBox, a.concreteMat, -1.2, h + 0.44 + h2 * 0.5, -1.0, w2, h2, d2);
        addPart(sg, a.unitBox, a.alucobondDarkMat, -1.2, h + 0.44 + h2 + 0.2, -1.0, w2 + 0.4, 0.4, d2 + 0.4);
        addPart(sg, a.unitBox, a.showcaseMat, -1.2, h + 2.2, -1.0 + d2 * 0.5 + 0.03, w2 * 0.72, 1.8, 0.08);
        totalH = h + h2 + 0.84;
    } else {
        // יחידות מיזוג אוויר תעשייתיות על הגג
        addPart(sg, a.unitBox, a.hvacMat, -w * 0.22, h + 0.95, -1.5, 2.2, 1.0, 1.6);
        addPart(sg, a.unitBox, a.hvacMat,  w * 0.18, h + 0.85,  1.2, 1.8, 0.8, 1.4);
    }

    // 3. קולונדת ויטרינות זכוכית משתקפת + עמודי הפרדה מחופים בחזית (+Z)
    const bays = 3;
    const bayW = (w - 2.4) / bays;
    for (let i = 0; i < bays; i++) {
        const bx = -w * 0.5 + 1.2 + bayW * (i + 0.5);
        const isDoorBay = (i === bays - 1);

        addPart(sg, a.unitBox, a.alucobondDarkMat, bx, 1.8, fz + 0.03, bayW - 0.55, 3.1, 0.12);
        addPart(sg, a.unitBox, a.showcaseMat, bx, 1.8, fz + 0.07, bayW - 0.85, 2.8, 0.06);

        if (isDoorBay) {
            // משקוף דלת כפולה וידיות אלומיניום (מוכן לכניסה עתידית)
            addPart(sg, a.unitBox, a.alucobondSilverMat, bx, 1.55, fz + 0.11, 2.1, 2.6, 0.08);
            addPart(sg, a.unitBox, a.showcaseMat, bx, 1.55, fz + 0.14, 1.85, 2.45, 0.05);
            addPart(sg, a.unitBox, a.alucobondDarkMat, bx, 1.55, fz + 0.17, 0.08, 2.45, 0.04);
        }
    }

    // 4. גגון קונסטרוקציית אלומיניום שטוח וריאליסטי מעל הכניסה והוויטרינות
    addPart(sg, a.unitBox, a.alucobondDarkMat, 0, 3.65, fz + 0.95, w - 0.8, 0.24, 1.9);
    addPart(sg, a.unitBox, a.alucobondSilverMat, 0, 3.65, fz + 1.92, w - 0.8, 0.14, 0.08);

    // 5. שלט חנות ריאליסטי צמוד לחזית מעל הגגון
    const signW = Math.min(w * 0.56, 10.5);
    const signH = 1.25;
    const signMats = [
        a.alucobondDarkMat, a.alucobondDarkMat,
        a.alucobondDarkMat, a.alucobondDarkMat,
השתמש בקוד בזהירות.
signMat, a.alucobondDarkMat
];
addPart(sg, a.unitBox, signMats, 0, h - 1.15, fz + 0.08, signW, signH, 0.16);
// קוליידר למבנה
const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
colliders.push(new THREE.Box3().setFromCenterAndSize(
new THREE.Vector3(x, totalH * 0.5, z),
new THREE.Vector3(swap ? d : w, totalH, swap ? w : d)
));
}
export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
const a = getShopAssets();
// 1. משטח אספלט מלא 75x75 ללא שום מסגרת סביב המשבצת
const roadBase = new THREE.Mesh(a.unitPlane, a.asphaltMat);
roadBase.scale.set(75, 75, 1);
roadBase.rotation.x = -Math.PI / 2;
roadBase.position.set(bx, 0.05, bz);
group.add(roadBase);
// 2. מדרכות אבן משתלבת רחבות משני צידי השדרה + אבני שפה (רציף בין משבצות)
[-21.5, 21.5].forEach(sz => {
const sidewalk = new THREE.Mesh(a.unitPlane, a.sidewalkMat);
sidewalk.scale.set(75, 32, 1);
sidewalk.rotation.x = -Math.PI / 2;
sidewalk.position.set(bx, 0.11, bz + sz);
group.add(sidewalk);
});
[-5.6, 5.6].forEach(cz => {
addPart(group, a.unitBox, a.curbMat, bx, 0.09, bz + cz, 75, 0.12, 0.25);
});
// 3. סימוני חניה לבנים וקו הפרדה ריאליסטיים לאורך השדרה המרכזית
addPart(group, a.unitPlane, a.linePaintMat, bx, 0.065, bz, 75, 1, 0.18).rotation.x = -Math.PI / 2;
for (let px = -30; px <= 30; px += 6) {
addPart(group, a.unitPlane, a.linePaintMat, bx + px, 0.065, bz - 4.2, 0.16, 1, 2.4).rotation.x = -Math.PI / 2;
addPart(group, a.unitPlane, a.linePaintMat, bx + px, 0.065, bz + 4.2, 0.16, 1, 2.4).rotation.x = -Math.PI / 2;
}
// 4. חלוקה ל-4: מבנה חנות גדול אחד בכל רבע, פונה אל המדרכה והשדרה המרכזית
const quadrants = [
{ ox: -18.5, oz: -17.5, rotY: 0 },
{ ox:  18.5, oz: -17.5, rotY: 0 },
{ ox: -18.5, oz:  17.5, rotY: Math.PI },
{ ox:  18.5, oz:  17.5, rotY: Math.PI }
];
const baseSeed = Math.abs(gx * 3 + gz * 5 + idx);
const anchorIdx = baseSeed % 4;
const wallMaterials = [a.stoneLightMat, a.stoneWarmMat, a.concreteMat];
quadrants.forEach((q, qIdx) => {
const variant = (qIdx === anchorIdx) ? 0 : (1 + ((baseSeed + qIdx) % 3));
const wallMat = wallMaterials[(baseSeed + qIdx) % wallMaterials.length];
const signMat = a.brandSigns[(baseSeed + qIdx * 2) % a.brandSigns.length];
addRealisticStore(group, colliders, bx + q.ox, bz + q.oz, q.rotY, variant, wallMat, signMat, a);
});
}

<FollowUp>
תבדוק איך המתחם המסחרי עם חיפוי האבן, ויטרינות הזכוכית המשתקפת, והחניות על האספלט נראה עכשיו — ואם זה הכיוון הריאליסטי שרצית, לאיזה מהאזורים הבאים נעבור (תשלח לי את הקובץ שלו):

* **`js/regions/civicZone.js`** (המרכז הציבורי - דרגה 4)
* **`js/regions/villasZone.js`** (שכונת הווילות - דרגה 3)
* **`js/regions/ruralZone.js`** (הכפר החקלאי - דרגה 3)
* **`js/regions/orchardsZone.js`** (הפרדסים - דרגה 3)
</FollowUp>
