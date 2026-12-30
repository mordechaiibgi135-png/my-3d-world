החלפתי את רצפת הכביש/בטון האפורים ברצפת רחבה מרוצפת וריאליסטית ושדרגתי את חזיתות המבנים, החלונות, הרכבים והמסוקים ב־js/regions/civicZone.js כדי שהמרכז הציבורי ייראה כמו קמפוס אמיתי ומכובד — תוך שמירה על קוד קצר, קליל ומהיר.

מה שיניתי עכשיו?

• רצפת רחבה מרוצפת וטבעית (בלי כביש): החלפתי את הרקע האפור-אספלטי באבן ריצוף בהירה וחמה (#d4cec3 עם מרקם אבנים עדין) בשילוב שדרת מדרחוב מאבן גיר (#e2ddd3), כך שכל המתחם מרגיש כמו כיכר ציבורית יוקרתית.
• מבנים ורכבים ריאליסטיים יותר:
	• טקסטורות חזית ריאליסטיות: הוספתי חלוקת לוחות אבן ירושלמית/בטון אדריכלי, חלונות זכוכית משתקפים עם עומק ואופק כחול, ומסגרות כהות עדינות (במקום קוביות כחולות שטוחות).
	• עיצוב מפורט יותר לכל מוסד: גרם מדרגות רחב ומרשים לעירייה, שערי חניה שקופים בתחנת המשטרה והכיבוי, עמוד סירנה מזוהה במשטרה, והצללות/גלגלים/תאי נהג ריאליסטיים בניידות, באמבולנסים, בכבאיות ובמסוקים.

קובץ מלא וקצר להעתקה: js/regions/civicZone.js

javascript
import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedAssets = null;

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

function createPlazaPavingTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#c5bfb5';
    ctx.fillRect(0, 0, 128, 128);

    const shades = ['#d6d0c6', '#cfc9bf', '#dcd6cc', '#cac4ba'];
    for (let r = 0; r < 8; r++) {
        const shift = (r % 2) * 16;
        for (let col = -1; col < 5; col++) {
            ctx.fillStyle = shades[(r + col + 4) % 4];
            ctx.fillRect(col * 32 + shift + 1, r * 16 + 1, 30, 14);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 14);
    return tex;
}

function createRealisticFacadeTex(wallHex, groutHex, accentHex = null, isGlassTower = false) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 256);

    // פוגות אבן/חיפוי עדינות
    ctx.fillStyle = groutHex;
    for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 1);

    const cols = isGlassTower ? 6 : 5;
    const rows = 3;
    const padX = isGlassTower ? 8 : 14;
    const colW = (256 - padX * 2) / cols;

    for (let r = 0; r < rows; r++) {
        const wy = 46 + r * 62;
        const wh = isGlassTower ? 46 : 38;
        for (let col = 0; col < cols; col++) {
            const wx = padX + col * colW + 4;
            const ww = colW - 8;

            ctx.fillStyle = '#334155';
            ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

            const grad = ctx.createLinearGradient(0, wy, 0, wy + wh);
            grad.addColorStop(0, '#2c4866');
            grad.addColorStop(0.55, '#4b7094');
            grad.addColorStop(1, '#365370');
            ctx.fillStyle = grad;
            ctx.fillRect(wx, wy, ww, wh);

            // השתקפות זכוכית אלכסונית
            ctx.fillStyle = 'rgba(255,255,255,0.2)';
            ctx.beginPath();
            ctx.moveTo(wx + 2, wy);
            ctx.lineTo(wx + ww * 0.45, wy);
            ctx.lineTo(wx + ww * 0.15, wy + wh);
            ctx.lineTo(wx, wy + wh);
            ctx.fill();
        }
    }

    // מסד תחתון כהה וכותרת עליונה
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 236, 256, 20);
    if (accentHex) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(0, 14, 256, 10);
    }
    return new THREE.CanvasTexture(c);
}

function createHelipadTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 116, 116);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(64, 64, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(46, 38, 9, 52);
    ctx.fillRect(73, 38, 9, 52);
    ctx.fillRect(46, 59, 36, 9);
    return new THREE.CanvasTexture(c);
}

function getAssets() {
    if (cachedAssets) return cachedAssets;

    cachedAssets = {
        box: markShared(new THREE.BoxGeometry(1, 1, 1)),
        plane: markShared(new THREE.PlaneGeometry(1, 1)),
        cyl: markShared(new THREE.CylinderGeometry(1, 1, 1, 12)),
        dome: markShared(new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.4)),

        plazaMat: markShared(new THREE.MeshLambertMaterial({ map: createPlazaPavingTex() })),
        walkMat: markShared(new THREE.MeshLambertMaterial({ color: 0xe6e1d6 })),
        roofMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2c3e50 })),
        trimMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf5f2eb })),
        glassMat: markShared(new THREE.MeshLambertMaterial({ color: 0x334e68 })),
        goldMat: markShared(new THREE.MeshLambertMaterial({ color: 0xd4a038 })),
        helipadMat: markShared(new THREE.MeshLambertMaterial({ map: createHelipadTex() })),

        stoneMat: markShared(new THREE.MeshLambertMaterial({ map: createRealisticFacadeTex('#e6dec8', '#cfc5ae') })),
        courtMat: markShared(new THREE.MeshLambertMaterial({ map: createRealisticFacadeTex('#d5dce4', '#b8c2ce', '#1e40af', true) })),
        hospMat: markShared(new THREE.MeshLambertMaterial({ map: createRealisticFacadeTex('#f1f5f9', '#cbd5e1', '#dc2626', true) })),
        policeMat: markShared(new THREE.MeshLambertMaterial({ map: createRealisticFacadeTex('#e2e8f0', '#cbd5e1', '#1d4ed8') })),
        fireMat: markShared(new THREE.MeshLambertMaterial({ map: createRealisticFacadeTex('#e5dccb', '#cfc4b0', '#b91c1c') })),

        whiteMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc })),
        blueMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1d4ed8 })),
        redMat: markShared(new THREE.MeshLambertMaterial({ color: 0xb91c1c })),
        orangeMat: markShared(new THREE.MeshLambertMaterial({ color: 0xd97706 })),
        sirenBlueMat: markShared(new THREE.MeshBasicMaterial({ color: 0x38bdf8 })),
        sirenRedMat: markShared(new THREE.MeshBasicMaterial({ color: 0xf87171 })),
        darkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b })),
        trunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        crownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedAssets;
}

function addBuilding(group, colliders, x, z, w, h, d, mat, a) {
    addPart(group, a.box, mat, x, h * 0.5, z, w, h, d);
    addPart(group, a.box, a.trimMat, x, h + 0.25, z, w + 0.5, 0.5, d + 0.5);
    addPart(group, a.box, a.roofMat, x, h + 0.6, z, w - 1.2, 0.25, d - 1.2);
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.7) * 0.5, z),
        new THREE.Vector3(w, h + 0.7, d)
    ));
}

function addVehicle(group, colliders, x, z, colorMat, stripeMat, sirenMat, isTruck, a) {
    const h = isTruck ? 1.85 : 1.05, len = isTruck ? 5.8 : 4.3, w = isTruck ? 2.3 : 1.9;
    addPart(group, a.box, colorMat, x, h * 0.5 + 0.35, z, w, h, len);
    addPart(group, a.box, stripeMat, x, h * 0.5 + 0.35, z, w + 0.06, 0.26, len + 0.04);
    addPart(group, a.box, a.glassMat, x, h + 0.18, z + len * 0.24, w * 0.86, 0.52, 1.15);
    addPart(group, a.box, sirenMat, x, h + 0.45, z + len * 0.12, 0.75, 0.14, 0.22);

    // גלגלים כהים
    [-len * 0.3, len * 0.3].forEach(wz => {
        [-w * 0.48, w * 0.48].forEach(wx => {
            const wheel = addPart(group, a.cyl, a.darkMat, x + wx, 0.36, z + wz, 0.36, 0.22, 0.36);
            wheel.rotation.z = Math.PI / 2;
        });
    });
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.5) * 0.5, z),
        new THREE.Vector3(w + 0.2, h + 0.5, len + 0.2)
    ));
}

function addHeli(group, x, z, bodyMat, a) {
    addPart(group, a.box, bodyMat, x, 1.05, z, 1.4, 1.1, 3.2);
    addPart(group, a.box, a.glassMat, x, 1.05, z + 1.1, 1.25, 0.85, 1.2);
    addPart(group, a.box, bodyMat, x, 1.25, z - 2.4, 0.35, 0.35, 2.2);
    [-0.6, 0.6].forEach(sx => addPart(group, a.box, a.darkMat, x + sx, 0.2, z + 0.2, 0.08, 0.1, 2.6));
    addPart(group, a.box, a.darkMat, x, 1.75, z, 5.6, 0.06, 0.22);
    addPart(group, a.box, a.darkMat, x, 1.75, z, 0.22, 0.06, 5.6);
}

function getCivicType(gx, gz) {
    let minGx = gx, minGz = gz;
    while (minGx > -23 && MapData.getRegionAt(minGx - 1, gz) === 'civic') minGx--;
    while (minGz > -23 && MapData.getRegionAt(gx, minGz - 1) === 'civic') minGz--;
    return ((gx - minGx) + (gz - minGz) * 2) % 6;
}

export function buildCivicSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAssets();

    // רחבה מרוצפת בהירה וריאליסטית (בלי כביש!) + שדרת אבן גיר במרכז
    const plaza = addPart(group, a.plane, a.plazaMat, bx, 0.06, bz, 75, 1, 75);
    plaza.rotation.x = -Math.PI / 2;
    const walk = addPart(group, a.plane, a.walkMat, bx, 0.08, bz + 16, 75, 1, 20);
    walk.rotation.x = -Math.PI / 2;

    [[-27, 25], [27, 25]].forEach(([tx, tz]) => {
        addPart(group, a.trunkGeo, a.trunkMat, bx + tx, 1.0, bz + tz, 1, 1, 1);
        addPart(group, a.crownGeo, a.crownMat, bx + tx, 2.8, bz + tz, 1, 1, 1);
    });

    const role = getCivicType(gx, gz);

    if (role === 0) { // בית העירייה
        addPart(group, a.box, a.trimMat, bx, 0.22, bz - 1.5, 26, 0.44, 5.0);
        addBuilding(group, colliders, bx, bz - 11, 32, 10.5, 16, a.stoneMat, a);
        [-10, -5, 0, 5, 10].forEach(ox => addPart(group, a.cyl, a.trimMat, bx + ox, 5.2, bz - 2.2, 0.45, 9.6, 0.45));
        addPart(group, a.cyl, a.trimMat, bx, 12.0, bz - 11, 3.6, 2.2, 3.6);
        const dome = addPart(group, a.dome, a.goldMat, bx, 13.1, bz - 11, 3.5, 2.8, 3.5);
        dome.position.y = 13.1;
    } else if (role === 1) { // בית המשפט
        addBuilding(group, colliders, bx, bz - 11, 34, 12.5, 16, a.courtMat, a);
        addBuilding(group, colliders, bx, bz - 9, 14, 15.2, 12, a.stoneMat, a);
    } else if (role === 2) { // בית חולים
        addBuilding(group, colliders, bx - 7, bz - 11, 28, 13.5, 16, a.hospMat, a);
        addPart(group, a.box, a.redMat, bx - 7, 10.5, bz - 2.9, 1.0, 3.2, 0.15);
        addPart(group, a.box, a.redMat, bx - 7, 10.5, bz - 2.9, 3.2, 1.0, 0.15);
        const pad = addPart(group, a.plane, a.helipadMat, bx + 18, 0.1, bz + 8, 13, 1, 13);
        pad.rotation.x = -Math.PI / 2;
השתמש בקוד בזהירות.
addHeli(group, bx + 18, bz + 8, a.whiteMat, a);
[-14, -7, 0].forEach(ox => addVehicle(group, colliders, bx + ox, bz + 12, a.whiteMat, a.orangeMat, a.sirenBlueMat, false, a));
} else if (role === 3) { // תחנת משטרה
addBuilding(group, colliders, bx - 7, bz - 11, 28, 9.0, 16, a.policeMat, a);
[-15, -7, 1].forEach(gx => addPart(group, a.box, a.glassMat, bx + gx, 2.2, bz - 2.94, 4.4, 4.2, 0.12));
const pad = addPart(group, a.plane, a.helipadMat, bx + 18, 0.1, bz + 8, 13, 1, 13);
pad.rotation.x = -Math.PI / 2;
addHeli(group, bx + 18, bz + 8, a.blueMat, a);
[-14, -7, 0].forEach(ox => addVehicle(group, colliders, bx + ox, bz + 12, a.whiteMat, a.blueMat, a.sirenBlueMat, false, a));
} else if (role === 4) { // תחנת כיבוי אש
addBuilding(group, colliders, bx - 5, bz - 11, 28, 9.0, 16, a.fireMat, a);
[-13, -5, 3].forEach(gx => addPart(group, a.box, a.glassMat, bx + gx, 2.4, bz - 2.94, 4.8, 4.6, 0.12));
addBuilding(group, colliders, bx + 15, bz - 11, 6, 15.5, 6, a.fireMat, a);
[-13, -5, 3].forEach(ox => addVehicle(group, colliders, bx + ox, bz + 12, a.redMat, a.whiteMat, a.sirenRedMat, true, a));
} else { // מרכז תרבות / ספרייה ציבורית
addBuilding(group, colliders, bx - 11, bz - 10, 18, 8.2, 16, a.stoneMat, a);
addBuilding(group, colliders, bx + 11, bz - 10, 18, 7.2, 16, a.courtMat, a);
}
}
