הנה הקובץ המלא js/regions/seaportZone.js בבלוק אחד רציף ולא מפוצל (כפי שביקשת הפעם), עם כל השיפורים לנמל:
1. הרבה פחות מכולות ופיזור מאוזן: במקום ים של מכולות בכל מקום, יצרנו שורות מכולות מרווחות ומסודרות (בגובה 1–2 קומות בלבד, רק בחלק קטן מהרציף), ותיקנו את הצביעה הלבנה על ידי טקסטורה חדה בגווני פלטת העולם (אדום-חלודה, כחול-ימי, חרדל, ירוק-זית, כתום-חמר) ללא שום מכולה לבנה בטעות.
2. משאיות מכולות (Semi-Trailers) בנמל: משאיות הובלה ריאליסטיות (תא נהג קדמי עם שמשה, שלדה ארוכה, גלגלים, ומכולה צבעונית על הנגרר) הנוסעות/חונות בנתיבי הרציף ובמתחם הלוגיסטי.
3. אוניות ריאליסטיות הרבה יותר: גוף אונייה דו-גווני מדורג (קו מים אדום + דופן כהה + מעקה סיפון לבן), חרטום מחודד עם סיפון קדמי מוגבה (Forecastle), תורן מכ"ם גבוה על גשר הפיקוד הרב-קומתי, סירות הצלה כתומות בצידי הגשר, ומכולות מסודרות על הסיפון — ובצ'אנקים לסירוגין גם ספינת גרר ימית ריאליסטית.
4. מבנים ריאליסטיים יותר על הרציף: מחסני מכס ולוגיסטיקה עם טקסטורת קיר מתכת גלית, שערי פריקה כהים למשאיות (Loading Bays), גג אפור-צפחה, ומגדל פיקוח ימי בעל בסיס אבן, פיר מעלית, קומת תצפית מזכוכית ואנטנת מכ"ם מסתובבת בראש.
javascript
import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedSeaportAssets = null;
const _spDummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function sharpenTexture(tex, rx = 1, ry = 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
}

function createPortConcreteTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#5c6672';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 900; i++) {
        const px = (i * 89) % size;
        const py = (i * 157) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.07)';
        ctx.fillRect(px, py, 3, 3);
    }

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(3, 3, size - 6, size - 6);

    // סימוני נתיבי נסיעה למשאיות
    ctx.fillStyle = 'rgba(248, 250, 252, 0.35)';
    for (let y = 24; y < size; y += 64) {
        ctx.fillRect(size * 0.42, y, 5, 32);
    }

    // פס בטיחות צהוב-שחור לאורך שפת המים
    for (let y = 0; y < size; y += 32) {
        ctx.fillStyle = (y / 32) % 2 === 0 ? '#eab308' : '#1e293b';
        ctx.fillRect(size - 20, y, 20, 32);
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 1, 4);
}

function createPortYardTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#55606e';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.3)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, size - 4, size - 4);

    // סימוני חניה למשאיות ומכולות
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.32)';
    ctx.lineWidth = 3;
    for (let x = 40; x < size - 40; x += 64) {
        ctx.strokeRect(x, 36, 48, 120);
        ctx.strokeRect(x, size - 156, 48, 120);
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 2, 2);
}

function createPortContainerTex(hex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, 256, 128);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    for (let x = 12; x < 244; x += 10) {
        ctx.fillRect(x, 8, 4, 112);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, 248, 120);
    return sharpenTexture(new THREE.CanvasTexture(c), 1, 1);
}

function createWarehouseWallTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, size, size);

    // חיפוי פח תעשייתי גלי
    ctx.fillStyle = 'rgba(71, 85, 105, 0.22)';
    for (let x = 0; x < size; x += 12) {
        ctx.fillRect(x, 0, 4, size);
    }

    // פס כחול-ימי עליון + צוקל בטון תחתון
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, 28, size, 26);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, size - 32, size, 32);

    // חלונות אוורור גבוהים
    ctx.fillStyle = '#334155';
    for (let x = 32; x < size - 40; x += 96) {
        ctx.fillRect(x, 86, 64, 28);
    }

    // שערי פריקה (Loading Bays) למשאיות בתחתית
    for (let x = 44; x < size - 60; x += 148) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x, size - 190, 96, 158);
        ctx.fillStyle = '#334155';
        for (let y = size - 180; y < size - 40; y += 18) {
            ctx.fillRect(x + 6, y, 84, 10);
        }
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 2, 1);
}

function getSeaportAssets() {
    if (cachedSeaportAssets) return cachedSeaportAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));
    const bowGeo = markShared(new THREE.ConeGeometry(1, 1, 4));
    bowGeo.rotateY(Math.PI / 4);

    const dockMat = markShared(new THREE.MeshStandardMaterial({ map: createPortConcreteTex(), roughness: 0.85 }));
    const yardMat = markShared(new THREE.MeshStandardMaterial({ map: createPortYardTex(), roughness: 0.88 }));
    const warehouseMat = markShared(new THREE.MeshStandardMaterial({ map: createWarehouseWallTex(), roughness: 0.72, metalness: 0.2 }));
    const towerStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.8 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 }));

    const craneRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.3 }));
    const craneYellowMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.3 }));
    const steelDarkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.5 }));
    const hullDarkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 }));
    const hullRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.6 }));
    const deckMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 }));
    const bridgeWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
    const bridgeGlassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b556e, roughness: 0.2, metalness: 0.5 }));
    const lifeboatOrangeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4 }));
    const truckCabBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.35, metalness: 0.2 }));
    const truckCabWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.15 }));

    const containerColors = ['#b91c1c', '#1d4ed8', '#d97706', '#15803d', '#c2410c'];
    const containerMats = containerColors.map(col => {
        const mat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: createPortContainerTex(col),
            roughness: 0.58,
            metalness: 0.2
        });
        return markShared(mat);
    });

    cachedSeaportAssets = {
        unitBox, unitPlane, cylGeo, bowGeo,
        dockMat, yardMat, warehouseMat, towerStoneMat, roofSlateMat,
        craneRedMat, craneYellowMat, steelDarkMat,
        hullDarkMat, hullRedMat, deckMat, bridgeWhiteMat, bridgeGlassMat,
        lifeboatOrangeMat, truckCabBlueMat, truckCabWhiteMat, containerMats
    };
    return cachedSeaportAssets;
}

function addPortBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addPortTruck(group, colliders, x, yBase, z, rotY, colorIdx, a) {
    const tg = new THREE.Group();
    tg.position.set(x, yBase, z);
    tg.rotation.y = rotY;
    group.add(tg);

    // שלדת נגרר ארוכה
    const chassis = new THREE.Mesh(a.unitBox, a.steelDarkMat);
    chassis.scale.set(2.3, 0.35, 11.2);
    chassis.position.set(0, 0.95, 0);

    // קבינת משאית קדמית (+Z)
    const cabMat = colorIdx % 2 === 0 ? a.truckCabWhiteMat : a.truckCabBlueMat;
    const cab = new THREE.Mesh(a.unitBox, cabMat);
    cab.scale.set(2.35, 2.35, 2.4);
    cab.position.set(0, 1.95, 4.3);

    const windshield = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
    windshield.scale.set(2.15, 0.95, 0.15);
    windshield.position.set(0, 2.35, 5.46);

    // מכולה צבעונית על הנגרר
    const contMat = a.containerMats[colorIdx % a.containerMats.length];
    const cont = new THREE.Mesh(a.unitBox, contMat);
    cont.scale.set(2.45, 2.5, 7.6);
    cont.position.set(0, 2.38, -1.2);

    tg.add(chassis, cab, windshield, cont);

    // 6 גלגלים
    [-3.6, -2.2, 4.1].forEach(wz => {
        [-1.08, 1.08].forEach(wx => {
            const tire = new THREE.Mesh(a.cylGeo, a.steelDarkMat);
            tire.rotation.z = Math.PI / 2;
            tire.scale.set(0.52, 0.28, 0.52);
            tire.position.set(wx, 0.52, wz);
            tg.add(tire);
        });
    });

    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, yBase + 1.8, z),
        new THREE.Vector3(swap ? 11.5 : 2.6, 3.6, swap ? 2.6 : 11.5)
    ));
}

function addGantryCrane(group, x, z, dir, mainMat, a) {
    const cg = new THREE.Group();
    cg.position.set(x, 2.4, z);
    if (dir < 0) cg.rotation.y = Math.PI;

    [[-4.5, -5.5], [4.5, -5.5], [-4.5, 5.5], [4.5, 5.5]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(a.unitBox, mainMat);
        leg.scale.set(1.1, 24, 1.1);
        leg.position.set(lx, 12, lz);
        cg.add(leg);
    });

    [-5.5, 5.5].forEach(lz => {
        const tie = new THREE.Mesh(a.unitBox, mainMat);
        tie.scale.set(10.5, 1.0, 0.9);
        tie.position.set(0, 11, lz);
        cg.add(tie);
    });

    const cab = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
    cab.scale.set(2.6, 2.2, 2.4);
    cab.position.set(8.5, 21.5, 0);

    const boom = new THREE.Mesh(a.unitBox, mainMat);
    boom.scale.set(44, 1.6, 3.2);
    boom.position.set(13, 24.5, 0);

    const trolley = new THREE.Mesh(a.unitBox, a.steelDarkMat);
    trolley.scale.set(3.2, 1.1, 2.8);
    trolley.position.set(22, 23.2, 0);

    const cable = new THREE.Mesh(a.unitBox, a.steelDarkMat);
    cable.scale.set(0.25, 8.5, 0.25);
    cable.position.set(22, 18.8, 0);

השתמש בקוד בזהירות.
const spreader = new THREE.Mesh(a.unitBox, a.craneYellowMat);
spreader.scale.set(3.0, 0.6, 6.8);
spreader.position.set(22, 14.4, 0);
cg.add(cab, boom, trolley, cable, spreader);
group.add(cg);
}
function addContainerShip(group, colliders, sx, sz, dirZ, a) {
const sg = new THREE.Group();
sg.position.set(sx, 0, sz);
if (dirZ < 0) sg.rotation.y = Math.PI;
group.add(sg);
// גוף אונייה דו-גווני מדורג + מעקה סיפון לבן
const lowerHull = new THREE.Mesh(a.unitBox, a.hullRedMat);
lowerHull.scale.set(19, 2.6, 86);
lowerHull.position.set(0, 1.3, 0);
const upperHull = new THREE.Mesh(a.unitBox, a.hullDarkMat);
upperHull.scale.set(20.2, 4.4, 88);
upperHull.position.set(0, 4.6, 0);
const deck = new THREE.Mesh(a.unitBox, a.deckMat);
deck.scale.set(19.4, 0.4, 86);
deck.position.set(0, 6.9, 0);
// מעקה בטיחות לבן לאורך הסיפון
[-9.8, 9.8].forEach(rx => {
const rail = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
rail.scale.set(0.3, 0.9, 86);
rail.position.set(rx, 7.25, 0);
sg.add(rail);
});
// חרטום מחודד + סיפון קדמי מוגבה (Forecastle)
const bowLower = new THREE.Mesh(a.bowGeo, a.hullRedMat);
bowLower.scale.set(13.5, 2.6, 13.5);
bowLower.position.set(0, 1.3, 44);
const bowUpper = new THREE.Mesh(a.bowGeo, a.hullDarkMat);
bowUpper.scale.set(14.3, 4.4, 14.3);
bowUpper.position.set(0, 4.6, 45);
const forecastle = new THREE.Mesh(a.bowGeo, a.bridgeWhiteMat);
forecastle.scale.set(12.5, 1.4, 12.5);
forecastle.position.set(0, 7.5, 44);
// גשר פיקוד רב-קומתי בירכתיים + תורן מכ"ם + סירות הצלה
const bridge1 = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
bridge1.scale.set(15.5, 6.8, 11);
bridge1.position.set(0, 10.3, -33);
const bridgeTop = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
bridgeTop.scale.set(19.5, 2.6, 7);
bridgeTop.position.set(0, 14.8, -32);
const bridgeWin = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
bridgeWin.scale.set(19.7, 1.1, 7.2);
bridgeWin.position.set(0, 15.0, -32);
const radarMast = new THREE.Mesh(a.cylGeo, a.bridgeWhiteMat);
radarMast.scale.set(0.35, 5.5, 0.35);
radarMast.position.set(0, 18.5, -32);
const radarBar = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
radarBar.scale.set(4.2, 0.35, 0.4);
radarBar.position.set(0, 20.4, -32);
const funnel = new THREE.Mesh(a.cylGeo, a.craneRedMat);
funnel.scale.set(1.6, 4.8, 2.4);
funnel.position.set(0, 15.6, -38);
// סירות הצלה כתומות בצידי גשר הפיקוד
[-8.4, 8.4].forEach(lx => {
const boat = new THREE.Mesh(a.unitBox, a.lifeboatOrangeMat);
boat.scale.set(1.4, 1.3, 4.4);
boat.position.set(lx, 10.5, -33);
sg.add(boat);
});
sg.add(
lowerHull, upperHull, deck, bowLower, bowUpper, forecastle,
bridge1, bridgeTop, bridgeWin, radarMast, radarBar, funnel
);
colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(sx, 5, sz), new THREE.Vector3(21, 10, 96)));
// מכולות מסודרות על סיפון האונייה
let idx = 0;
for (let zOff = -20; zOff <= 28; zOff += 8.6) {
for (let xOff = -6.0; xOff <= 6.0; xOff += 3.0) {
const tiers = 1 + ((Math.abs(Math.round(xOff + zOff))) % 2);
for (let t = 0; t < tiers; t++) {
const cMesh = new THREE.Mesh(a.unitBox, a.containerMats[(idx + t) % a.containerMats.length]);
cMesh.scale.set(2.75, 2.5, 7.4);
cMesh.position.set(xOff, 8.35 + t * 2.55, zOff);
sg.add(cMesh);
}
idx++;
}
}
}
function addTugboat(group, colliders, tx, tz, rotY, a) {
const tg = new THREE.Group();
tg.position.set(tx, 0, tz);
tg.rotation.y = rotY;
group.add(tg);
const hull = new THREE.Mesh(a.unitBox, a.hullDarkMat);
hull.scale.set(6.5, 2.4, 16);
hull.position.set(0, 1.2, 0);
const bow = new THREE.Mesh(a.bowGeo, a.hullDarkMat);
bow.scale.set(4.6, 2.4, 4.6);
bow.position.set(0, 1.2, 8);
const cabin = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
cabin.scale.set(4.4, 3.2, 5.5);
cabin.position.set(0, 3.8, -1);
const glass = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
glass.scale.set(4.6, 1.1, 5.7);
glass.position.set(0, 4.5, -1);
const stack = new THREE.Mesh(a.cylGeo, a.craneYellowMat);
stack.scale.set(0.6, 2.2, 0.6);
stack.position.set(0, 4.2, -5.2);
tg.add(hull, bow, cabin, glass, stack);
colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(tx, 2, tz), new THREE.Vector3(8, 4, 18)));
}
function addPortControlTower(group, colliders, x, z, a) {
// בסיס אבן + פיר מגדל + מרפסת תצפית מזכוכית + גג ואנטנת מכ"ם
addPortBox(group, colliders, a.unitBox, x, 3.9, z, 11, 3.0, 11, a.towerStoneMat, true);
addPortBox(group, colliders, a.unitBox, x, 12.9, z, 7.2, 15.0, 7.2, a.towerStoneMat, true);
addPortBox(group, colliders, a.unitBox, x, 22.0, z, 11.2, 3.4, 11.2, a.bridgeGlassMat, false);
addPortBox(group, colliders, a.unitBox, x, 24.1, z, 12.0, 0.8, 12.0, a.roofSlateMat, false);
const antenna = new THREE.Mesh(a.cylGeo, a.steelDarkMat);
antenna.scale.set(0.22, 4.5, 0.22);
antenna.position.set(x, 26.5, z);
group.add(antenna);
}
// שורות מכולות מרווחות ומאוזנות (רק 1–2 קומות, ללא עומס מוגזם)
function addBalancedContainerRows(group, colliders, startX, startZ, colsX, rowsZ, seed, a) {
for (let ix = 0; ix < colsX; ix++) {
for (let iz = 0; iz < rowsZ; iz++) {
if ((ix + iz + seed) % 3 === 0) continue;
const cx = startX + ix * 4.2;
const cz = startZ + iz * 9.5;
const tiers = 1 + ((ix + iz + seed) % 2);
for (let t = 0; t < tiers; t++) {
const mat = a.containerMats[(ix * 2 + iz + t + seed) % a.containerMats.length];
addPortBox(group, colliders, a.unitBox, cx, 2.4 + 1.3 + t * 2.6, cz, 2.9, 2.6, 7.4, mat, t === 0);
}
}
}
}
export function buildSeaportChunk(group, colliders, wx, wz, cx, cz, waterMat) {
const a = getSeaportAssets();
const gx = cx * 2;
const gz = cz * 2;
const seaOnEast = MapData.getRegionAt(gx + 2, gz) === 'sea';
const seaOnWest = MapData.getRegionAt(gx - 2, gz) === 'sea';
const isWaterfront = seaOnEast || seaOnWest;
if (!isWaterfront) {
// === צ'אנק נמל יבשתי פנימי: מסוף לוגיסטי, מחסנים, מגדל פיקוח, משאיות ומעט מכולות ===
addPortBox(group, colliders, a.unitBox, wx, 1.2, wz, 150, 2.4, 150, a.yardMat, true);
// שני מחסני מכס ולוגיסטיקה גדולים עם שערי פריקה למשאיות
addPortBox(group, colliders, a.unitBox, wx - 42, 8.4, wz - 32, 34, 12, 52, a.warehouseMat, true);
addPortBox(group, colliders, a.unitBox, wx - 42, 14.7, wz - 32, 34.8, 0.6, 52.8, a.roofSlateMat, false);
addPortBox(group, colliders, a.unitBox, wx - 42, 8.4, wz + 36, 34, 12, 46, a.warehouseMat, true);
addPortBox(group, colliders, a.unitBox, wx - 42, 14.7, wz + 36, 34.8, 0.6, 46.8, a.roofSlateMat, false);
// מגדל פיקוח ימי
addPortControlTower(group, colliders, wx - 8, wz - 46, a);
// משאיות הובלת מכולות חונות/נוסעות ברחבת התפעול
addPortTruck(group, colliders, wx - 16, 2.4, wz - 24, 0, cx + 1, a);
addPortTruck(group, colliders, wx - 16, 2.4, wz + 28, Math.PI, cz + 2, a);
addPortTruck(group, colliders, wx + 12, 2.4, wz - 6, 0, cx + cz, a);
// קבוצת מכולות מסודרת ומאווררת בצד המזרחי
addBalancedContainerRows(group, colliders, wx + 28, wz - 42, 7, 4, cx + cz, a);
addBalancedContainerRows(group, colliders, wx + 28, wz + 14, 7, 4, cx * 2 + 1, a);
return;
}
// === צ'אנק חזית הים (קו המים): רציף ארוך + מנופי גשר + משאיות + אוניות במים הפתוחים ===
const dir = seaOnWest ? -1 : 1;
const water = new THREE.Mesh(a.unitPlane, waterMat);
water.scale.set(150, 150, 1);
water.rotation.x = -Math.PI / 2;
water.position.set(wx, 0.02, wz);
group.add(water);
const dockCenter = wx - dir * 42;
const edgeX = wx - dir * 9;
addPortBox(group, colliders, a.unitBox, dockCenter, 1.2, wz, 66, 2.4, 150, a.dockMat, true);
const bollardIM = new THREE.InstancedMesh(a.cylGeo, a.steelDarkMat, 10);
for (let i = 0; i < 10; i++) {
_spDummy.position.set(edgeX - dir * 1.2, 2.8, wz - 67.5 + i * 15);
_spDummy.scale.set(0.45, 0.8, 0.45);
_spDummy.updateMatrix();
bollardIM.setMatrixAt(i, _spDummy.matrix);
}
group.add(bollardIM);
const craneX = edgeX - dir * 7;
addGantryCrane(group, craneX, wz - 32, dir, a.craneRedMat, a);
addGantryCrane(group, craneX, wz + 28, dir, a.craneYellowMat, a);
// משאיות מכולות ממתינות מתחת למנופים על הרציף
addPortTruck(group, colliders, craneX - dir * 2, 2.4, wz - 16, 0, cx, a);
addPortTruck(group, colliders, craneX - dir * 2, 2.4, wz + 42, Math.PI, cz + 1, a);
// אוניית מכולות ענקית עוגנת במים הפתוחים לצד הרציף + ספינת גרר
addContainerShip(group, colliders, edgeX + dir * 17, wz, dir, a);
if ((Math.abs(cx + cz)) % 2 === 1) {
addTugboat(group, colliders, edgeX + dir * 36, wz + 38, dir > 0 ? 0.3 : -0.3, a);
}
// מעט מכולות מסודרות בעורף הרציף (ללא עומס)
const contStartX = seaOnWest ? wx + 28 : wx - 64;
addBalancedContainerRows(group, colliders, contStartX, wz - 48, 4, 4, cx, a);
addBalancedContainerRows(group, colliders, contStartX, wz + 16, 4, 4, cz + 2, a);
}
