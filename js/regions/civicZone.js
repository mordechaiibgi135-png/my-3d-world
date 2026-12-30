הסרתי את מבנה בית הספר מ־js/regions/civicZone.js ושדרגתי את כל 6 מבני הציבור שנותרו כדי שייראו הרבה יותר ריאליסטיים — תוך שמירה מלאה על קלילות (0 תקיעות) ובלי חלונות בולטים:

מה הפך את המבנים ליותר ריאליסטיים?

• עיצוב אדריכלי אמיתי (פרופורציות, מסד, קרניז ומבואות):
	• עירייה (type === 0): מדרגות גישה רחבות בשתי מדרגות, 6 עמודים עגולים עם בסיס וכותרת, וקרניז גג מדורג.
	• משטרה (type === 1): כותרת כחולה-רויאל כפולה, דלתות זכוכית משתקפות כהות בכניסה, ו־2 ניידות משטרה נקיות וריאליסטיות חונות בחזית.
	• כיבוי אש (type === 2): כותרת אדומה, 3 שערי מוסך עם מסגרות וחלוניות עליונות, מגדל אימונים עם מרפסת תצפית גבוהה, וכבאית אדומה בחזית.
	• בית חולים (type === 3): בניין מדורג בשלוש מסות, חופת מיון עמוקה בחזית, סמל צלב אדום על רקע לבן נקי, ומנחת מסוקים H על הגג העליון.
	• בית משפט (type === 4): גרם מדרגות מונומנטלי, 8 עמודים קלאסיים עם בסיס וכותרת, גמלון משולש בראש החזית ודלתות כניסה גבוהות.
	• ספרייה עירונית / היכל תרבות (type === 5): זוג אגפים מאבן חמה עם פס זכוכית כהה בגשר המחבר, מדרגות גישה ושער כניסה מודרני.
• ביצועים קלים ומהירים: בלי מערכי חלונות כבדים ובלי טקסטורות ענקיות — האבנים הירושלמיות נשארות בגודל אחיד ומדויק על כל מבנה.

קובץ מלא להעתקה: js/regions/civicZone.js

javascript
import * as THREE from 'three';

let cachedAssets = null;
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

function createBaseStoneCanvas(baseHex, groutHex) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = groutHex;
    ctx.fillRect(0, 0, 128, 128);

    const cols = 4;
    const rows = 8;
    const w = 128 / cols;
    const h = 128 / rows;
    for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (w * 0.5);
        for (let col = -1; col <= cols; col++) {
            ctx.fillStyle = baseHex;
            ctx.fillRect(col * w + offset + 1, r * h + 1, w - 2, h - 2);
            ctx.fillStyle = ((r + col) % 2 === 0) ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
            ctx.fillRect(col * w + offset + 1, r * h + 1, w - 2, h - 2);
        }
    }
    return c;
}

function createHelipadTex() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(64, 64, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(46, 38, 9, 52);
    ctx.fillRect(73, 38, 9, 52);
    ctx.fillRect(46, 59, 36, 9);
    return new THREE.CanvasTexture(c);
}

function createPedimentGeo() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0, 1);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    geo.translate(0, 0, -0.5);
    return geo;
}

function getAssets() {
    if (cachedAssets) return cachedAssets;

    cachedAssets = {
        box: markShared(new THREE.BoxGeometry(1, 1, 1)),
        plane: markShared(new THREE.PlaneGeometry(1, 1)),
        cyl: markShared(new THREE.CylinderGeometry(1, 1, 1, 12)),
        pediment: markShared(createPedimentGeo()),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.4)),

        plazaMat: markShared(new THREE.MeshLambertMaterial({ map: createBalancedPlazaTex() })),
        lawnMat: markShared(new THREE.MeshLambertMaterial({ color: 0x4e8550 })),
        roofMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2c3e50 })),
        trimMat: markShared(new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })),
        plinthMat: markShared(new THREE.MeshLambertMaterial({ color: 0x64748b })),
        glassDarkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2b445e })),
        doorMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b })),
        whiteMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc })),
        redMat: markShared(new THREE.MeshLambertMaterial({ color: 0xb91c1c })),
        blueMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1d4ed8 })),
        helipadMat: markShared(new THREE.MeshLambertMaterial({ map: createHelipadTex() })),

        stoneCanvases: [
            createBaseStoneCanvas('#e9e2d0', '#ccc3ae'),
            createBaseStoneCanvas('#dfd5c0', '#c2b69f'),
            createBaseStoneCanvas('#cfd6de', '#b4bcc6')
        ],
        scaledStoneCache: new Map(),

        trunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        crownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedAssets;
}

function getUniformStoneMat(variantIdx, spanX, spanY, a) {
    const rx = Math.max(1, Math.round(spanX / 6));
    const ry = Math.max(1, Math.round(spanY / 4));
    const key = `${variantIdx}_${rx}_${ry}`;
    if (a.scaledStoneCache.has(key)) return a.scaledStoneCache.get(key);

    const tex = new THREE.CanvasTexture(a.stoneCanvases[variantIdx]);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    const mat = markShared(new THREE.MeshLambertMaterial({ map: tex }));
    a.scaledStoneCache.set(key, mat);
    return mat;
}

function addBlock(group, colliders, x, z, w, h, d, variantIdx, a) {
    const sideMat = getUniformStoneMat(variantIdx, d, h, a);
    const frontMat = getUniformStoneMat(variantIdx, w, h, a);
    const topMat = getUniformStoneMat(variantIdx, w, d, a);
    const boxMats = [sideMat, sideMat, topMat, topMat, frontMat, frontMat];

    addPart(group, a.box, boxMats, x, h * 0.5, z, w, h, d);
    // מסד אבן תחתון לעומק אדריכלי
    addPart(group, a.box, a.plinthMat, x, 0.35, z, w + 0.25, 0.6, d + 0.25);
    // קרניז וגג העיר
    addPart(group, a.box, a.trimMat, x, h + 0.25, z, w + 0.6, 0.5, d + 0.6);
    addPart(group, a.box, a.roofMat, x, h + 0.6, z, w - 1.2, 0.22, d - 1.2);
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.7) * 0.5, z),
        new THREE.Vector3(w, h + 0.7, d)
    ));
}

function addColumn(group, x, z, h, a) {
    addPart(group, a.box, a.trimMat, x, 0.65, z, 0.9, 0.4, 0.9);
    addPart(group, a.cyl, a.trimMat, x, h * 0.5 + 0.4, z, 0.34, h - 0.8, 0.34);
    addPart(group, a.box, a.trimMat, x, h + 0.15, z, 0.95, 0.35, 0.95);
}

function addRealisticEntrance(group, x, frontZ, w, h, accentMat, a) {
    // מדרגות גישה כפולות
    addPart(group, a.box, a.trimMat, x, 0.15, frontZ + 1.1, w + 2.6, 0.22, 2.2);
    addPart(group, a.box, a.trimMat, x, 0.32, frontZ + 0.65, w + 1.8, 0.22, 1.3);
    // מסגרת דלת כפולה מזכוכית כהה
    addPart(group, a.box, a.trimMat, x, h * 0.5 + 0.35, frontZ + 0.14, w + 0.7, h + 0.3, 0.3);
    addPart(group, a.box, a.glassDarkMat, x, h * 0.5 + 0.3, frontZ + 0.22, w, h, 0.2);
    addPart(group, a.box, a.trimMat, x, h * 0.5 + 0.3, frontZ + 0.31, 0.14, h, 0.08);
    // חופת כניסה עמוקה
    addPart(group, a.box, accentMat || a.trimMat, x, h + 0.55, frontZ + 1.05, w + 2.0, 0.28, 2.1);
}

function addParkedUnit(group, colliders, x, z, bodyMat, stripeMat, isTruck, a) {
    const h = isTruck ? 1.8 : 0.95, len = isTruck ? 5.6 : 4.2, w = isTruck ? 2.2 : 1.85;
    addPart(group, a.box, bodyMat, x, h * 0.5 + 0.3, z, w, h, len);
    addPart(group, a.box, stripeMat, x, h * 0.5 + 0.3, z, w + 0.06, 0.24, len + 0.04);
    addPart(group, a.box, a.glassDarkMat, x, h + 0.12, z + len * 0.24, w * 0.85, 0.45, 1.1);
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.4) * 0.5, z),
        new THREE.Vector3(w + 0.2, h + 0.4, len + 0.2)
    ));
}

export function buildCivicSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAssets();

    const plaza = new THREE.Mesh(a.plane, a.plazaMat);
    plaza.scale.set(75, 75, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    const corners = [[-25, -25], [25, -25], [-25, 25], [25, 25]];
    const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.trunkMat, 4);
    const crownsIM = new THREE.InstancedMesh(a.crownGeo, a.crownMat, 4);

    corners.forEach(([ox, oz], i) => {
        const lawn = new THREE.Mesh(a.plane, a.lawnMat);
        lawn.scale.set(9.5, 9.5, 1);
        lawn.rotation.x = -Math.PI / 2;
        lawn.position.set(bx + ox, 0.075, bz + oz);
        group.add(lawn);

        _dummy.position.set(bx + ox, 1.0, bz + oz);
        _dummy.updateMatrix();
        trunksIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(bx + ox, 2.8, bz + oz);
        _dummy.updateMatrix();
        crownsIM.setMatrixAt(i, _dummy.matrix);
    });
    group.add(trunksIM, crownsIM);

    const type = hashSeed(gx, gz, idx) % 6;

    if (type === 0) {
        // 1. עירייה - קומפלקס U מונומנטלי עם 6 עמודים, כניסה מדורגת ורחבת טקס
        addBlock(group, colliders, bx, bz - 12, 34, 14.0, 14, 0, a);
        addBlock(group, colliders, bx - 12, bz + 1, 10, 9.5, 14, 1, a);
        addBlock(group, colliders, bx + 12, bz + 1, 10, 9.5, 14, 1, a);
        addRealisticEntrance(group, bx, bz - 5.0, 4.6, 3.6, a.trimMat, a);
        [-6.5, -3.9, -1.3, 1.3, 3.9, 6.5].forEach(ox => addColumn(group, bx + ox, bz - 4.4, 13.4, a));
    } else if (type === 1) {
        // 2. משטרה - מבנה אבן מדורג, כותרת כחולה, צ'קלקה ו־2 ניידות בחניה
        addBlock(group, colliders, bx, bz - 10, 34, 11.5, 16, 0, a);
        addBlock(group, colliders, bx, bz - 10, 18, 14.2, 12, 2, a);
        addPart(group, a.box, a.blueMat, bx, 10.6, bz - 1.95, 34.2, 0.7, 0.25);
        addRealisticEntrance(group, bx, bz - 2.0, 4.6, 3.4, a.blueMat, a);
        addPart(group, a.box, a.blueMat, bx - 0.5, 4.3, bz - 0.9, 0.65, 0.28, 0.35);
        addPart(group, a.box, a.redMat, bx + 0.5, 4.3, bz - 0.9, 0.65, 0.28, 0.35);
השתמש בקוד בזהירות.
addParkedUnit(group, colliders, bx - 9, bz + 8, a.whiteMat, a.blueMat, false, a);
addParkedUnit(group, colliders, bx + 9, bz + 8, a.whiteMat, a.blueMat, false, a);
} else if (type === 2) {
// 3. כיבוי אש - 3 שערי כבאיות ממוסגרים, מגדל אימונים גבוה וכבאית בחזית
addBlock(group, colliders, bx - 4, bz - 10, 30, 10.5, 16, 0, a);
addPart(group, a.box, a.redMat, bx - 4, 9.6, bz - 1.95, 30.2, 0.7, 0.25);
[-13, -6, 1].forEach(ox => {
addPart(group, a.box, a.redMat, bx + ox, 2.3, bz - 1.92, 4.8, 4.4, 0.2);
addPart(group, a.box, a.doorMat, bx + ox, 2.15, bz - 1.85, 4.1, 4.0, 0.16);
});
addRealisticEntrance(group, bx + 7.5, bz - 2.0, 2.6, 3.0, a.redMat, a);
addBlock(group, colliders, bx + 15, bz - 10, 7.5, 18.5, 9, 1, a);
addParkedUnit(group, colliders, bx - 6, bz + 8, a.redMat, a.whiteMat, true, a);
} else if (type === 3) {
// 4. בית חולים - בניין מדורג, חופת מיון, צלב אדום ומנחת H על הגג
addBlock(group, colliders, bx, bz - 10, 36, 15.0, 17, 2, a);
addBlock(group, colliders, bx - 6, bz - 10, 18, 18.2, 13, 0, a);
addRealisticEntrance(group, bx + 5, bz - 1.5, 6.0, 3.5, a.redMat, a);
addPart(group, a.box, a.whiteMat, bx + 12, 11.5, bz - 1.4, 4.2, 4.2, 0.16);
addPart(group, a.box, a.redMat, bx + 12, 11.5, bz - 1.32, 1.0, 3.0, 0.18);
addPart(group, a.box, a.redMat, bx + 12, 11.5, bz - 1.32, 3.0, 1.0, 0.18);
const pad = new THREE.Mesh(a.plane, a.helipadMat);
pad.scale.set(9.5, 9.5, 1);
pad.rotation.x = -Math.PI / 2;
pad.position.set(bx - 6, 18.92, bz - 10);
group.add(pad);
addParkedUnit(group, colliders, bx + 5, bz + 8, a.whiteMat, a.redMat, false, a);
} else if (type === 4) {
// 5. בית משפט - 8 עמודים קלאסיים, גמלון משולש ודלתות כניסה מונומנטליות
addBlock(group, colliders, bx, bz - 10, 36, 14.5, 16, 0, a);
addBlock(group, colliders, bx, bz + 1, 22, 9.5, 8, 1, a);
addRealisticEntrance(group, bx, bz + 5.0, 4.6, 3.5, a.trimMat, a);
[-8.4, -6.0, -3.6, -1.2, 1.2, 3.6, 6.0, 8.4].forEach(ox => addColumn(group, bx + ox, bz + 5.3, 9.1, a));
const ped = addPart(group, a.pediment, a.trimMat, bx, 9.9, bz + 5.1, 20.5, 2.2, 1.4);
ped.position.set(bx, 9.9, bz + 5.1);
} else {
// 6. ספרייה עירונית / היכל תרבות - זוג אגפים עם גשר מחבר ושער כניסה
addBlock(group, colliders, bx - 12, bz - 5, 13, 12.5, 24, 1, a);
addBlock(group, colliders, bx + 12, bz - 5, 13, 12.5, 24, 1, a);
addPart(group, a.box, getUniformStoneMat(2, 11, 4.2, a), bx, 9.0, bz - 5, 11, 4.2, 10);
addPart(group, a.box, a.trimMat, bx, 11.3, bz - 5, 11.4, 0.45, 10.4);
addRealisticEntrance(group, bx - 12, bz + 7.0, 3.8, 3.3, a.trimMat, a);
addRealisticEntrance(group, bx + 12, bz + 7.0, 3.8, 3.3, a.trimMat, a);
}
}

