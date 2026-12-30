שדרגתי את js/regions/civicZone.js כדי שכל מבנה ייראה הרבה יותר ריאליסטי ומעמיק — בלי לוותר על הקו הנקי והמהירות:

מה הוספתי כדי להפוך את זה לריאליסטי?

• טקסטורת חלונות משתקפים (createWindowTex): במקום ריבוע כחול שטוח, יצרתי חלונות עם גרדיאנט שמיים ואופק, משקוף מחולק והשתקפות אלכסונית עדינה.
• עומק אדריכלי (Plinths & Cornices): לכל בניין יש עכשיו מסד אבן כהה בתחתית (Plinth), קרניז בולט עם צל מתחת לגג ואדני חלון תלת-ממדיים מתחת לכל חלון.
• מבואת כניסה ריאליסטית: מדרגות גישה רחבות, גגון עמוק, דלתות זכוכית כפולות עם ידית/משקוף מרכזי.
• תיקון באגים קטנים בקוד הקודם: השלמתי את מערכי ה־ys בחלונות של הספרייה ובית הספר כדי שלא תהיה שום שגיאת תחביר.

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
            ctx.fillStyle = ((r + col) % 2 === 0) ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)';
            ctx.fillRect(col * w + offset + 1, r * h + 1, w - 2, h - 2);
        }
    }
    return c;
}

function createRealisticWindowTex() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, '#1e354d');
    grad.addColorStop(0.55, '#3b5c7d');
    grad.addColorStop(1, '#263f59');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    // השתקפות זכוכית עדינה
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(10, 64);
    ctx.lineTo(0, 64);
    ctx.closePath();
    ctx.fill();

    // חלוקת משקוף פנימית
    ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
    ctx.fillRect(31, 0, 2, 64);
    ctx.fillRect(0, 31, 64, 2);

    return new THREE.CanvasTexture(c);
}

function getAssets() {
    if (cachedAssets) return cachedAssets;

    cachedAssets = {
        box: markShared(new THREE.BoxGeometry(1, 1, 1)),
        plane: markShared(new THREE.PlaneGeometry(1, 1)),
        cyl: markShared(new THREE.CylinderGeometry(1, 1, 1, 12)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.4)),

        plazaMat: markShared(new THREE.MeshLambertMaterial({ map: createBalancedPlazaTex() })),
        lawnMat: markShared(new THREE.MeshLambertMaterial({ color: 0x4e8550 })),
        roofMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2c3e50 })),
        trimMat: markShared(new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })),
        plinthMat: markShared(new THREE.MeshLambertMaterial({ color: 0x64748b })),
        shadowTrimMat: markShared(new THREE.MeshLambertMaterial({ color: 0x94a3b8 })),
        darkFrameMat: markShared(new THREE.MeshLambertMaterial({ color: 0x334155 })),
        windowMat: markShared(new THREE.MeshLambertMaterial({ map: createRealisticWindowTex() })),
        doorMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b })),
        redMat: markShared(new THREE.MeshLambertMaterial({ color: 0xb91c1c })),
        blueMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1d4ed8 })),
        courtMat: markShared(new THREE.MeshLambertMaterial({ color: 0x9a6b56 })),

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
    addPart(group, a.box, a.plinthMat, x, 0.45, z, w + 0.24, 0.8, d + 0.24);
    // קרניז עליון וגג העיר
    addPart(group, a.box, a.shadowTrimMat, x, h - 0.1, z, w + 0.3, 0.25, d + 0.3);
    addPart(group, a.box, a.trimMat, x, h + 0.25, z, w + 0.65, 0.5, d + 0.65);
    addPart(group, a.box, a.roofMat, x, h + 0.6, z, w - 1.2, 0.22, d - 1.2);
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.7) * 0.5, z),
        new THREE.Vector3(w, h + 0.7, d)
    ));
}

function addEntrance(group, x, frontZ, w, h, accentMat, a) {
    // מדרגת כניסה רחבה
    addPart(group, a.box, a.trimMat, x, 0.16, frontZ + 0.85, w + 2.2, 0.24, 1.8);
    // מסגרת כניסה ודלת זכוכית כפולה עם עמוד הפרדה
    addPart(group, a.box, a.trimMat, x, h * 0.5 + 0.2, frontZ + 0.15, w + 0.8, h + 0.3, 0.35);
    addPart(group, a.box, a.windowMat, x, h * 0.5 + 0.15, frontZ + 0.24, w, h, 0.22);
    addPart(group, a.box, a.trimMat, x, h * 0.5 + 0.15, frontZ + 0.34, 0.16, h, 0.1);
    // גגון כניסה עמוק
    addPart(group, a.box, accentMat || a.trimMat, x, h + 0.45, frontZ + 1.05, w + 2.2, 0.3, 2.1);
}

function addWindowGrid(group, xs, ys, frontZ, winW, winH, a) {
    ys.forEach(y => {
        xs.forEach(x => {
            addPart(group, a.box, a.darkFrameMat, x, y, frontZ + 0.04, winW + 0.26, winH + 0.26, 0.1);
            addPart(group, a.box, a.windowMat, x, y, frontZ + 0.08, winW, winH, 0.08);
            // אדן חלון בולט מתחת לחלון
            addPart(group, a.box, a.trimMat, x, y - winH * 0.5 - 0.16, frontZ + 0.14, winW + 0.45, 0.16, 0.28);
        });
    });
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

    const type = hashSeed(gx, gz, idx) % 7;

    if (type === 0) {
        // 1. עירייה
        addBlock(group, colliders, bx, bz - 12, 34, 14.0, 14, 0, a);
        addBlock(group, colliders, bx - 12, bz + 1, 10, 9.5, 14, 1, a);
        addBlock(group, colliders, bx + 12, bz + 1, 10, 9.5, 14, 1, a);
        addEntrance(group, bx, bz - 5.0, 4.4, 3.6, a.trimMat, a);
        [-5.2, -2.6, 2.6, 5.2].forEach(ox => addPart(group, a.cyl, a.trimMat, bx + ox, 8.8, bz - 4.7, 0.35, 8.2, 0.35));
        addWindowGrid(group, [bx - 12, bx + 12], [3.2, 6.8], bz + 8.0, 3.2, 2.1, a);
    } else if (type === 1) {
        // 2. משטרה
        addBlock(group, colliders, bx, bz - 8, 34, 11.5, 16, 0, a);
        addBlock(group, colliders, bx, bz - 8, 18, 14.0, 12, 2, a);
        addPart(group, a.box, a.blueMat, bx, 10.6, bz + 0.05, 34.2, 0.75, 0.25);
        addEntrance(group, bx, bz, 4.6, 3.4, a.blueMat, a);
        addPart(group, a.box, a.blueMat, bx - 0.5, 4.2, bz + 1.1, 0.65, 0.28, 0.35);
        addPart(group, a.box, a.redMat, bx + 0.5, 4.2, bz + 1.1, 0.65, 0.28, 0.35);
        addWindowGrid(group, [bx - 12, bx - 7.5, bx + 7.5, bx + 12], [3.2, 7.4], bz, 2.4, 2.0, a);
    } else if (type === 2) {
        // 3. כיבוי אש
        addBlock(group, colliders, bx - 4, bz - 8, 30, 10.5, 16, 0, a);
        addPart(group, a.box, a.redMat, bx - 4, 9.6, bz + 0.05, 30.2, 0.75, 0.25);
        [-13, -6, 1].forEach(ox => {
השתמש בקוד בזהירות.
addPart(group, a.box, a.redMat, bx + ox, 2.3, bz + 0.06, 4.8, 4.4, 0.2);
addPart(group, a.box, a.doorMat, bx + ox, 2.15, bz + 0.12, 4.1, 4.0, 0.16);
});
addEntrance(group, bx + 7.5, bz, 2.6, 3.0, a.redMat, a);
addWindowGrid(group, [bx - 13, bx - 6, bx + 1, bx + 7.5], [6.8], bz, 3.0, 1.8, a);
addBlock(group, colliders, bx + 15, bz - 8, 7.5, 18.5, 9, 1, a);
addWindowGrid(group, [bx + 15], [4.5, 9.5, 14.5], bz - 3.5, 2.2, 2.8, a);
} else if (type === 3) {
// 4. בית חולים
addBlock(group, colliders, bx, bz - 8, 36, 15.0, 17, 2, a);
addBlock(group, colliders, bx - 6, bz - 8, 18, 18.0, 13, 0, a);
addEntrance(group, bx + 4, bz + 0.5, 6.2, 3.5, a.redMat, a);
addPart(group, a.box, a.redMat, bx + 12, 11.5, bz + 0.6, 1.0, 3.2, 0.2);
addPart(group, a.box, a.redMat, bx + 12, 11.5, bz + 0.6, 3.2, 1.0, 0.2);
addWindowGrid(group, [bx - 13, bx - 8, bx - 3, bx + 11.5], [3.2, 7.2], bz + 0.5, 2.8, 1.9, a);
} else if (type === 4) {
// 5. בית משפט
addBlock(group, colliders, bx, bz - 9, 36, 14.5, 16, 0, a);
addBlock(group, colliders, bx, bz + 2, 20, 9.0, 8, 1, a);
addEntrance(group, bx, bz + 6.0, 4.2, 3.4, a.trimMat, a);
[-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].forEach(ox => addPart(group, a.cyl, a.trimMat, bx + ox, 4.5, bz + 6.25, 0.38, 8.6, 0.38));
addWindowGrid(group, [bx - 13.5, bx + 13.5], [4.5, 10.2], bz - 1.0, 2.4, 3.4, a);
} else if (type === 5) {
// 6. ספרייה עירונית / היכל תרבות
addBlock(group, colliders, bx - 12, bz - 4, 13, 12.5, 24, 1, a);
addBlock(group, colliders, bx + 12, bz - 4, 13, 12.5, 24, 1, a);
addPart(group, a.box, getUniformStoneMat(2, 11, 4.2, a), bx, 9.0, bz - 4, 11, 4.2, 10);
addPart(group, a.box, a.trimMat, bx, 11.3, bz - 4, 11.4, 0.45, 10.4);
addEntrance(group, bx - 12, bz + 8.0, 3.6, 3.2, a.trimMat, a);
addWindowGrid(group, [bx - 12, bx + 12], [7.8], bz + 8.0, 6.8, 5.2, a);
} else {
// 7. בית ספר
addBlock(group, colliders, bx - 3, bz - 11, 32, 9.5, 14, 0, a);
addBlock(group, colliders, bx + 11, bz + 2, 12, 8.5, 14, 1, a);
addEntrance(group, bx - 3, bz - 4.0, 4.0, 3.1, a.blueMat, a);
addWindowGrid(group, [bx - 14, bx - 9.5, bx + 3.5, bx + 8], [3.2, 6.8], bz - 4.0, 2.8, 1.9, a);
const court = new THREE.Mesh(a.plane, a.courtMat);
court.scale.set(16, 12, 1);
court.rotation.x = -Math.PI / 2;
court.position.set(bx - 6, 0.075, bz + 9);
group.add(court);
}
}

<FollowUp>
אם המרכז הציבורי הריאליסטי סגור לשביעות רצונך, לאיזה מהאזורים הבאים מדרגה 3 נעבור (תשלח לי את הקובץ שלו):

* **`js/regions/villasZone.js`** (שכונת הווילות)
* **`js/regions/ruralZone.js`** (הכפר החקלאי)
* **`js/regions/orchardsZone.js`** (הפרדסים)
</FollowUp>
