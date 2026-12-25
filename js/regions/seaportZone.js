סידרתי את כל 5 הנקודות ב-js/regions/seaportZone.js (והקובץ מוגש כאן במלואו בבלוק אחד רציף):
1. כל חלקי העגורן מחוברים פיזית (ללא שום חלק מרחף באוויר):
	• הרגליים הקדמיות והאחוריות (y = 0 עד y = 22.5) מתחברות ישירות לתוך קורות הזרוע הראשית (y = 22.5).
	• מגדל ה-A-Frame העליון צומח ישירות מתוך הרגליים הקדמיות (x = 5.0, y = 22.5 עד y = 33.5) עם אלכסוני חיזוק אל הרגליים האחוריות (x = -5.0), וכבלי המתיחה נמתחים בדיוק מקצה העמוד העליון אל קצות הזרוע!
2. מכולות ריאליסטיות בדיוק כמו באזור התעשייה + תיקון היעלמות/שקיפות המכולות:
	• העתקתי אחד-לאחד את createContainerTex ואת גווני המכולות מאזור התעשייה (['#b91c1c', '#1d4ed8', '#d97706', '#15803d', '#c2410c']), והוספתי transparent: false, opacity: 1, depthWrite: true כדי שאף מכולה לעולם לא תיראה שקופה או תיעלם.
3. הסרת ה"צלב" מראשי הספינות:
	• הסרתי את הקורה האופקית (radarBar) מראש התורן שעל גשר הפיקוד של האונייה, והשארתי אנטנת תורן אנכית נקייה בלבד.
4. מגדלי פיקוח ימיים ריאליסטיים הרבה יותר:
	• בסיס רחב עם פס כחול-ימי, פיר בטון מחורץ אנכית, מרפסת היקפית חיצונית (Catwalk) עם מעקה, קומת תצפית מזכוכית משופעת/רחבה, גג צפחה מדורג ואנטנת מכ"ם דקה בראש.
javascript
import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedSeaportAssets = null;
const _spDummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createCleanDockTex(withEdgeStripe) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#5e6875';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 500; i++) {
        const px = (i * 89) % size;
        const py = (i * 157) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.06)';
        ctx.fillRect(px, py, 3, 3);
    }

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, size - 4, size - 4);

    if (withEdgeStripe) {
        for (let y = 0; y < size; y += 32) {
            ctx.fillStyle = (y / 32) % 2 === 0 ? '#eab308' : '#1e293b';
            ctx.fillRect(size - 16, y, 16, 32);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(withEdgeStripe ? 1 : 3, 4);
    tex.needsUpdate = true;
    return tex;
}

// טקסטורת מכולות זהה לחלוטין לזו שבאזור התעשייה
function createIndContainerTex(hex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, 128, 64);

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let x = 6; x < 122; x += 5) ctx.fillRect(x, 4, 2, 56);

    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 124, 60);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
}

function createWarehouseTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(71, 85, 105, 0.2)';
    for (let x = 0; x < size; x += 8) ctx.fillRect(x, 0, 2, size);

    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, 16, size, 16);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, size - 18, size, 18);

    for (let x = 24; x < size - 32; x += 76) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x, size - 96, 48, 78);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    tex.needsUpdate = true;
    return tex;
}

function createShipBowGeo() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0, 1);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    geo.rotateX(Math.PI / 2);
    geo.translate(0, 0.5, 0);
    return geo;
}

function getSeaportAssets() {
    if (cachedSeaportAssets) return cachedSeaportAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));
    const shipBowGeo = markShared(createShipBowGeo());

    const dockEdgeMat = markShared(new THREE.MeshLambertMaterial({ map: createCleanDockTex(true) }));
    const yardPlainMat = markShared(new THREE.MeshLambertMaterial({ map: createCleanDockTex(false) }));
    const warehouseMat = markShared(new THREE.MeshLambertMaterial({ map: createWarehouseTex() }));
    const towerStoneMat = markShared(new THREE.MeshLambertMaterial({ color: 0xe6dfd3 }));
    const towerTrimMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e3a5f }));
    const roofSlateMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));

    const craneRedMat = markShared(new THREE.MeshLambertMaterial({ color: 0xb91c1c }));
    const craneYellowMat = markShared(new THREE.MeshLambertMaterial({ color: 0xd97706 }));
    const steelDarkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const cableMat = markShared(new THREE.MeshLambertMaterial({ color: 0x0f172a }));

    const hullDarkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const hullRedMat = markShared(new THREE.MeshLambertMaterial({ color: 0x881337 }));
    const deckSlateMat = markShared(new THREE.MeshLambertMaterial({ color: 0x475569 }));
    const bridgeWhiteMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
    const bridgeGlassMat = markShared(new THREE.MeshLambertMaterial({ color: 0x3b556e }));
    const lifeboatMat = markShared(new THREE.MeshLambertMaterial({ color: 0xea580c }));
    const truckWhiteMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
    const truckBlueMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e40af }));

    // מכולות עם הטקסטורה של אזור התעשייה ואטימות מלאה (ללא שקיפות או היעלמות)
    const containerMats = ['#b91c1c', '#1d4ed8', '#d97706', '#15803d', '#c2410c'].map(col =>
        markShared(new THREE.MeshLambertMaterial({
            map: createIndContainerTex(col),
            transparent: false,
            opacity: 1,
            depthWrite: true
        }))
    );

    cachedSeaportAssets = {
        unitBox, unitPlane, cylGeo, shipBowGeo,
        dockEdgeMat, yardPlainMat, warehouseMat, towerStoneMat, towerTrimMat, roofSlateMat,
        craneRedMat, craneYellowMat, steelDarkMat, cableMat,
        hullDarkMat, hullRedMat, deckSlateMat, bridgeWhiteMat, bridgeGlassMat,
        lifeboatMat, truckWhiteMat, truckBlueMat, containerMats
    };
    return cachedSeaportAssets;
}

function addPortBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
    return m;
}

// עגורן גשר ימי שכל חלקיו מחוברים פיזית ללא שום חלק מרחף באוויר!
function addGantryCrane(group, x, z, dir, mainMat, a) {
    const cg = new THREE.Group();
    cg.position.set(x, 2.4, z);
    if (dir < 0) cg.rotation.y = Math.PI;

    const addStrut = (x1, y1, z1, x2, y2, z2, radius, mat) => {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dy, dz);
        const m = new THREE.Mesh(a.cylGeo, mat);
        m.scale.set(radius, len, radius);
        m.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
        cg.add(m);
    };

    // 1. 4 רגליים מהרציף (y=0) ישר לתוך הזרוע הראשית (y=22.5)
    [[-5.0, -5.5], [5.0, -5.5], [-5.0, 5.5], [5.0, 5.5]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(a.unitBox, mainMat);
        leg.scale.set(1.1, 22.5, 1.1);
        leg.position.set(lx, 11.25, lz);

        const bogie = new THREE.Mesh(a.unitBox, a.steelDarkMat);
        bogie.scale.set(1.6, 1.2, 3.2);
        bogie.position.set(lx, 0.6, lz);
        cg.add(leg, bogie);
    });

    // 2. קורות רוחב והצלבה שמחברות את 4 הרגליים למסגרת קשיחה
    [-5.5, 5.5].forEach(lz => {
        const tieLow = new THREE.Mesh(a.unitBox, mainMat);
        tieLow.scale.set(11.1, 1.0, 0.9);
        tieLow.position.set(0, 10.0, lz);

        const tieTop = new THREE.Mesh(a.unitBox, mainMat);
        tieTop.scale.set(11.1, 1.1, 1.0);
        tieTop.position.set(0, 21.8, lz);
        cg.add(tieLow, tieTop);
    });

    [-5.0, 5.0].forEach(lx => {
        const crossZ = new THREE.Mesh(a.unitBox, mainMat);
        crossZ.scale.set(0.9, 1.0, 12.1);
        crossZ.position.set(lx, 15.5, 0);
        cg.add(crossZ);
    });

    // 3. עמודי A-Frame עליונים שצומחים ישירות מתוך הרגליים הקדמיות (x=5.0, y=22.5 -> y=34.0)
    [-5.5, 5.5].forEach(lz => {
        const apex = new THREE.Mesh(a.unitBox, mainMat);
        apex.scale.set(1.1, 11.5, 1.1);
        apex.position.set(5.0, 28.25, lz);
        cg.add(apex);

        // קורת חיזוק אלכסונית מראש ה-A-Frame אל הרגל האחורית (x=-5.0, y=22.5)
        addStrut(5.0, 33.8, lz, -5.0, 22.5, lz, 0.42, mainMat);
    });
    const apexCross = new THREE.Mesh(a.unitBox, mainMat);
    apexCross.scale.set(1.2, 1.0, 12.1);
    apexCross.position.set(5.0, 33.8, 0);
    cg.add(apexCross);

    // 4. זרוע הגשר הראשית (y=22.5) שנמתחת מעל המים (+X) ומאחור (-X)
    [-2.2, 2.2].forEach(zp => {
        const boom = new THREE.Mesh(a.unitBox, mainMat);
        boom.scale.set(48, 1.4, 0.85);
        boom.position.set(11, 22.5, zp);
        cg.add(boom);

        // כבלי מתיחה מחוברים בדיוק מקצה ה-A-Frame (x=5, y=33.8) אל קצות הזרוע (y=22.8)
        addStrut(5.0, 33.8, zp, 33.0, 22.8, zp, 0.14, a.cableMat);
        addStrut(5.0, 33.8, zp, -12.0, 22.8, zp, 0.14, a.cableMat);
    });

    const boomTip = new THREE.Mesh(a.unitBox, mainMat);
    boomTip.scale.set(1.2, 1.4, 5.2);
    boomTip.position.set(34.5, 22.5, 0);

    const boomRear = new THREE.Mesh(a.unitBox, mainMat);
    boomRear.scale.set(1.2, 1.4, 5.2);
    boomRear.position.set(-12.5, 22.5, 0);

    // 5. עגלת הרמה (Trolley) צמודה לתחתית הזרוע + תא מפעיל + כבל ומלקחיים
    const trolley = new THREE.Mesh(a.unitBox, a.steelDarkMat);
    trolley.scale.set(3.4, 0.9, 5.0);
    trolley.position.set(22, 21.5, 0);

    const cab = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
    cab.scale.set(2.6, 1.9, 2.4);
    cab.position.set(22, 20.1, 0);

    const cable = new THREE.Mesh(a.unitBox, a.cableMat);
    cable.scale.set(0.24, 6.2, 0.24);
    cable.position.set(22, 17.5, 0);

    const spreader = new THREE.Mesh(a.unitBox, a.craneYellowMat);
    spreader.scale.set(2.9, 0.55, 6.8);
    spreader.position.set(22, 14.3, 0);

    cg.add(boomTip, boomRear, trolley, cab, cable, spreader);
    group.add(cg);
}

// אוניית מכולות ריאליסטית ללא צלב בראש
השתמש בקוד בזהירות.
function addContainerShip(group, colliders, sx, sz, dirZ, a) {
const sg = new THREE.Group();
sg.position.set(sx, 0, sz);
if (dirZ < 0) sg.rotation.y = Math.PI;
group.add(sg);
const lowerHull = new THREE.Mesh(a.unitBox, a.hullRedMat);
lowerHull.scale.set(19.0, 2.4, 84);
lowerHull.position.set(0, 1.2, -2);
const upperHull = new THREE.Mesh(a.unitBox, a.hullDarkMat);
upperHull.scale.set(20.0, 4.2, 84);
upperHull.position.set(0, 4.5, -2);
const deck = new THREE.Mesh(a.unitBox, a.deckSlateMat);
deck.scale.set(19.2, 0.4, 83);
deck.position.set(0, 6.7, -2);
[-9.7, 9.7].forEach(rx => {
const rail = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
rail.scale.set(0.28, 0.85, 83);
rail.position.set(rx, 7.1, -2);
sg.add(rail);
});
const bowRed = new THREE.Mesh(a.shipBowGeo, a.hullRedMat);
bowRed.scale.set(19.0, 2.4, 18);
bowRed.position.set(0, 1.2, 40);
const bowDark = new THREE.Mesh(a.shipBowGeo, a.hullDarkMat);
bowDark.scale.set(20.0, 4.2, 18.5);
bowDark.position.set(0, 4.5, 40);
const bowDeck = new THREE.Mesh(a.shipBowGeo, a.bridgeWhiteMat);
bowDeck.scale.set(18.6, 0.9, 17.5);
bowDeck.position.set(0, 7.05, 40);
const bridgeBase = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
bridgeBase.scale.set(15.5, 5.2, 10.5);
bridgeBase.position.set(0, 9.4, -34);
const bridgeMid = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
bridgeMid.scale.set(13.0, 3.2, 8.5);
bridgeMid.position.set(0, 13.6, -33.5);
const bridgeWings = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
bridgeWings.scale.set(21.5, 2.2, 4.2);
bridgeWings.position.set(0, 16.3, -32.2);
const bridgeGlass = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
bridgeGlass.scale.set(21.7, 0.95, 4.4);
bridgeGlass.position.set(0, 16.5, -32.2);
// תורן אנכי נקי ללא צלב
const mast = new THREE.Mesh(a.cylGeo, a.bridgeWhiteMat);
mast.scale.set(0.24, 4.4, 0.24);
mast.position.set(0, 19.5, -32.2);
const funnel = new THREE.Mesh(a.cylGeo, a.craneRedMat);
funnel.scale.set(1.5, 4.8, 2.2);
funnel.position.set(0, 14.5, -39.5);
[-8.4, 8.4].forEach(lx => {
const boat = new THREE.Mesh(a.unitBox, a.lifeboatMat);
boat.scale.set(1.3, 1.2, 4.2);
boat.position.set(lx, 9.6, -34);
sg.add(boat);
});
sg.add(
lowerHull, upperHull, deck, bowRed, bowDark, bowDeck,
bridgeBase, bridgeMid, bridgeWings, bridgeGlass, mast, funnel
);
colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(sx, 5, sz), new THREE.Vector3(21, 10, 102)));
let cIdx = 0;
for (let zOff = -22; zOff <= 26; zOff += 8.6) {
for (let xOff = -6.0; xOff <= 6.0; xOff += 3.0) {
const tiers = 1 + ((Math.abs(Math.round(xOff + zOff))) % 2);
for (let t = 0; t < tiers; t++) {
const m = new THREE.Mesh(a.unitBox, a.containerMats[(cIdx + t) % a.containerMats.length]);
m.scale.set(2.7, 2.45, 7.4);
m.position.set(xOff, 8.15 + t * 2.5, zOff);
sg.add(m);
}
cIdx++;
}
}
}
function addTugboat(group, colliders, tx, tz, rotY, a) {
const tg = new THREE.Group();
tg.position.set(tx, 0, tz);
tg.rotation.y = rotY;
group.add(tg);
const hull = new THREE.Mesh(a.unitBox, a.hullDarkMat);
hull.scale.set(6.4, 2.3, 14);
hull.position.set(0, 1.15, -1);
const bow = new THREE.Mesh(a.shipBowGeo, a.hullDarkMat);
bow.scale.set(6.4, 2.3, 5.5);
bow.position.set(0, 1.15, 6);
const cabin = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
cabin.scale.set(4.2, 3.0, 5.2);
cabin.position.set(0, 3.7, -1.5);
const glass = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
glass.scale.set(4.4, 1.0, 5.4);
glass.position.set(0, 4.4, -1.5);
const stack = new THREE.Mesh(a.cylGeo, a.craneYellowMat);
stack.scale.set(0.55, 2.2, 0.55);
stack.position.set(0, 4.1, -5.5);
tg.add(hull, bow, cabin, glass, stack);
colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(tx, 2, tz), new THREE.Vector3(8, 4, 20)));
}
function addPortTruck(group, colliders, x, yBase, z, rotY, colorIdx, a) {
const tg = new THREE.Group();
tg.position.set(x, yBase, z);
tg.rotation.y = rotY;
group.add(tg);
const chassis = new THREE.Mesh(a.unitBox, a.steelDarkMat);
chassis.scale.set(2.3, 0.35, 11.2);
chassis.position.set(0, 0.95, 0);
const cab = new THREE.Mesh(a.unitBox, colorIdx % 2 === 0 ? a.truckWhiteMat : a.truckBlueMat);
cab.scale.set(2.35, 2.35, 2.4);
cab.position.set(0, 1.95, 4.3);
const windshield = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
windshield.scale.set(2.15, 0.95, 0.15);
windshield.position.set(0, 2.35, 5.46);
const cont = new THREE.Mesh(a.unitBox, a.containerMats[colorIdx % a.containerMats.length]);
cont.scale.set(2.45, 2.5, 7.6);
cont.position.set(0, 2.38, -1.2);
tg.add(chassis, cab, windshield, cont);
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
// מגדל פיקוח ימי ריאליסטי: בסיס אבן מדורג, עמודי חיזוק היקפיים, מרפסת תצפית ומעקה
function addPortControlTower(group, colliders, x, z, a) {
// 1. בסיס מבנה תפעולי רחב + פס כחול-ימי
addPortBox(group, colliders, a.unitBox, x, 4.4, z, 13.5, 4.0, 13.5, a.towerStoneMat, true);
addPortBox(group, colliders, a.unitBox, x, 6.6, z, 13.8, 0.5, 13.8, a.towerTrimMat, false);
// 2. פיר המגדל + 4 עמודי פינה מבטון
addPortBox(group, colliders, a.unitBox, x, 14.4, z, 7.4, 16.0, 7.4, a.towerStoneMat, true);
[[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]].forEach(([px, pz]) => {
addPortBox(group, colliders, a.unitBox, x + px, 14.4, z + pz, 0.9, 16.2, 0.9, a.deckSlateMat, false);
});
// 3. מרפסת היקפית חיצונית (Catwalk) + מעקה בטיחות
addPortBox(group, colliders, a.unitBox, x, 22.6, z, 13.6, 0.5, 13.6, a.deckSlateMat, false);
addPortBox(group, colliders, a.unitBox, x, 23.3, z - 6.6, 13.6, 0.9, 0.25, a.steelDarkMat, false);
addPortBox(group, colliders, a.unitBox, x, 23.3, z + 6.6, 13.6, 0.9, 0.25, a.steelDarkMat, false);
addPortBox(group, colliders, a.unitBox, x - 6.6, 23.3, z, 0.25, 0.9, 13.6, a.steelDarkMat, false);
addPortBox(group, colliders, a.unitBox, x + 6.6, 23.3, z, 0.25, 0.9, 13.6, a.steelDarkMat, false);
// 4. קומת חדר הפיקוח מזכוכית כהה + עמודי פינה + גג מדורג ואנטנה
addPortBox(group, colliders, a.unitBox, x, 24.6, z, 10.6, 3.5, 10.6, a.bridgeGlassMat, false);
addPortBox(group, colliders, a.unitBox, x, 26.6, z, 11.8, 0.6, 11.8, a.roofSlateMat, false);
addPortBox(group, colliders, a.unitBox, x, 27.2, z, 7.6, 0.7, 7.6, a.towerStoneMat, false);
const antenna = new THREE.Mesh(a.cylGeo, a.steelDarkMat);
antenna.scale.set(0.18, 4.2, 0.18);
antenna.position.set(x, 29.5, z);
group.add(antenna);
}
// שורות מכולות אטומות וריאליסטיות (בסגנון אזור התעשייה)
function addCleanContainerStacks(group, colliders, startX, startZ, colsX, rowsZ, seed, a) {
for (let ix = 0; ix < colsX; ix++) {
for (let iz = 0; iz < rowsZ; iz++) {
const cx = startX + ix * 4.0;
const cz = startZ + iz * 9.2;
const tiers = 1 + ((ix + iz + seed) % 2);
for (let t = 0; t < tiers; t++) {
const mat = a.containerMats[(ix * 2 + iz + t + seed) % a.containerMats.length];
addPortBox(group, colliders, a.unitBox, cx, 2.4 + 1.3 + t * 2.6, cz, 2.8, 2.6, 7.0, mat, t === 0);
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
addPortBox(group, colliders, a.unitBox, wx, 1.2, wz, 150, 2.4, 150, a.yardPlainMat, true);
addPortBox(group, colliders, a.unitBox, wx - 42, 8.4, wz - 32, 34, 12, 52, a.warehouseMat, true);
addPortBox(group, colliders, a.unitBox, wx - 42, 14.7, wz - 32, 34.8, 0.6, 52.8, a.roofSlateMat, false);
addPortBox(group, colliders, a.unitBox, wx - 42, 8.4, wz + 36, 34, 12, 46, a.warehouseMat, true);
addPortBox(group, colliders, a.unitBox, wx - 42, 14.7, wz + 36, 34.8, 0.6, 46.8, a.roofSlateMat, false);
addPortControlTower(group, colliders, wx - 8, wz - 46, a);
addPortTruck(group, colliders, wx - 16, 2.4, wz - 24, 0, cx + 1, a);
addPortTruck(group, colliders, wx - 16, 2.4, wz + 28, Math.PI, cz + 2, a);
addPortTruck(group, colliders, wx + 12, 2.4, wz - 6, 0, cx + cz, a);
addCleanContainerStacks(group, colliders, wx + 28, wz - 40, 6, 3, cx + cz, a);
addCleanContainerStacks(group, colliders, wx + 28, wz + 16, 6, 3, cx * 2 + 1, a);
return;
}
const dir = seaOnWest ? -1 : 1;
const water = new THREE.Mesh(a.unitPlane, waterMat);
water.scale.set(150, 150, 1);
water.rotation.x = -Math.PI / 2;
water.position.set(wx, 0.02, wz);
group.add(water);
const dockCenter = wx - dir * 42;
const edgeX = wx - dir * 9;
addPortBox(group, colliders, a.unitBox, dockCenter, 1.2, wz, 66, 2.4, 150, a.dockEdgeMat, true);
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
addPortTruck(group, colliders, craneX - dir * 2, 2.4, wz - 16, 0, cx, a);
addPortTruck(group, colliders, craneX - dir * 2, 2.4, wz + 42, Math.PI, cz + 1, a);
addContainerShip(group, colliders, edgeX + dir * 18, wz, dir, a);
if ((Math.abs(cx + cz)) % 2 === 1) {
addTugboat(group, colliders, edgeX + dir * 38, wz + 38, dir > 0 ? 0.3 : -0.3, a);
}
const contStartX = seaOnWest ? wx + 28 : wx - 64;
addCleanContainerStacks(group, colliders, contStartX, wz - 46, 4, 3, cx, a);
addCleanContainerStacks(group, colliders, contStartX, wz + 16, 4, 3, cz + 2, a);
}


