איזה רפרנס מעולה — עכשיו הכיוון ברור לגמרי.
בתמונה שצירפת רואים בדיוק את ה־DNA שהופך את המרכז הציבורי למרשים, ישראלי וריאליסטי:
1. שפה אדריכלית אחידה ומזוהה לכל המבנים: כל מבני הציבור בנויים מאבן ירושלמית בהירה (#ebe3d3) עם מסגרות גג נקיות, ובראש כל מבנה שלט עברי גדול וברור (עירייה, משטרה, כיבוי אש, בית חולים, בית משפט, ספרייה עירונית, בית ספר, מרכז קהילתי).
2. פארק/כיכר מזרקה במרכז הקמפוס: במרכז האשכול יש פארק ירוק מטופח עם שבילי הליכה מתעקלים/מוצלבים ומזרקה עגולה כחולה במרכז, שמחבר את כל המבנים סביבו לרובע אחד.
3. פרטים שמזהים כל מבנה מיד:
	• עירייה: מבנה אבן מרכזי עם שני אגפים, שלט "עירייה" ומזרקה עגולה בחזית.
	• משטרה: אבן בהירה + פס כחול-רויאל, שלט "משטרה", דגל ישראל ו־3 ניידות בחניה.
	• כיבוי אש: אבן בהירה + חזית אדומה, שלט "כיבוי אש", מגדל אימונים גבוה מימין, מנחת H על הגג ו־3 כבאיות.
	• בית חולים: מבנה לבן-אבן רחב עם קיר זכוכית, שלט "בית חולים" + צלב אדום, מנחת H על הגג ו־3 אמבולנסים.
	• בית משפט: אבן בהירה עם אכסדרת עמודים גבוהים בחזית ושלט "בית משפט".
	• בית ספר: מבנה אבן דו-קומתי + מגרש ספורט צמוד עם סככת הצללה ושלט "בית ספר".
	• ספרייה עירונית / מרכז קהילתי: חזית זכוכית קשתית/רחבה עם שלט ברור.
4. קוד קצר, קליל ומהיר (MeshLambertMaterial + טקסטורות קומפקטיות) — בלי תקיעות ובלי שורות מיותרות.

קובץ מלא להעתקה: js/regions/civicZone.js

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

function createSignTex(text, textColor = '#1e293b', bgColor = '#f5f0e6', accent = null) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 512, 128);
    if (accent) {
        ctx.fillStyle = accent;
        ctx.fillRect(0, 0, 512, 14);
        ctx.fillRect(0, 114, 512, 14);
    }
    ctx.fillStyle = textColor;
    ctx.font = 'bold 62px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 68);
    return new THREE.CanvasTexture(c);
}

function createStoneFacadeTex(wallHex = '#ebe3d3', accentHex = null) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = 'rgba(120, 105, 85, 0.14)';
    for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 1);

    for (let r = 0; r < 3; r++) {
        const wy = 46 + r * 62;
        for (let col = 0; col < 5; col++) {
            const wx = 16 + col * 46;
            ctx.fillStyle = '#334155';
            ctx.fillRect(wx - 2, wy - 2, 34, 42);
            ctx.fillStyle = '#476b8c';
            ctx.fillRect(wx, wy, 30, 38);
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.fillRect(wx + 3, wy + 3, 9, 32);
        }
    }
    if (accentHex) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(0, 16, 256, 14);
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
    ctx.beginPath(); ctx.arc(64, 64, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(46, 38, 9, 52);
    ctx.fillRect(73, 38, 9, 52);
    ctx.fillRect(46, 59, 36, 9);
    return new THREE.CanvasTexture(c);
}

function createIsraelFlagTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 80;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 128, 80);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 10, 128, 11);
    ctx.fillRect(0, 59, 128, 11);
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(64, 26); ctx.lineTo(76, 48); ctx.lineTo(52, 48); ctx.closePath();
    ctx.moveTo(64, 54); ctx.lineTo(76, 32); ctx.lineTo(52, 32); ctx.closePath();
    ctx.stroke();
    return new THREE.CanvasTexture(c);
}

function getAssets() {
    if (cachedAssets) return cachedAssets;

    const stoneMat = markShared(new THREE.MeshLambertMaterial({ map: createStoneFacadeTex('#ebe3d3') }));
    const policeMat = markShared(new THREE.MeshLambertMaterial({ map: createStoneFacadeTex('#e9e4da', '#1d4ed8') }));
    const fireMat = markShared(new THREE.MeshLambertMaterial({ map: createStoneFacadeTex('#ebe3d3', '#b91c1c') }));
    const hospMat = markShared(new THREE.MeshLambertMaterial({ map: createStoneFacadeTex('#f1f5f9', '#dc2626') }));

    const makeSignMats = (text, color, bg, accent = null) => {
        const face = markShared(new THREE.MeshBasicMaterial({ map: createSignTex(text, color, bg, accent) }));
        const side = markShared(new THREE.MeshLambertMaterial({ color: bg }));
        return [side, side, side, side, face, side];
    };

    cachedAssets = {
        box: markShared(new THREE.BoxGeometry(1, 1, 1)),
        plane: markShared(new THREE.PlaneGeometry(1, 1)),
        cyl: markShared(new THREE.CylinderGeometry(1, 1, 1, 16)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.45)),

        pavingMat: markShared(new THREE.MeshLambertMaterial({ color: 0xd8d2c7 })),
        grassMat: markShared(new THREE.MeshLambertMaterial({ color: 0x4e8c4a })),
        asphaltMat: markShared(new THREE.MeshLambertMaterial({ color: 0x3b424c })),
        waterMat: markShared(new THREE.MeshLambertMaterial({ color: 0x38bdf8 })),
        courtFloorMat: markShared(new THREE.MeshLambertMaterial({ color: 0x9a6b56 })),

        trimMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf7f3eb })),
        roofMat: markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 })),
        glassMat: markShared(new THREE.MeshLambertMaterial({ color: 0x3b5c7a })),
        helipadMat: markShared(new THREE.MeshLambertMaterial({ map: createHelipadTex() })),
        flagMat: markShared(new THREE.MeshBasicMaterial({ map: createIsraelFlagTex() })),

        stoneMat, policeMat, fireMat, hospMat,
        whiteMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc })),
        blueMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1d4ed8 })),
        redMat: markShared(new THREE.MeshLambertMaterial({ color: 0xb91c1c })),
        orangeMat: markShared(new THREE.MeshLambertMaterial({ color: 0xea580c })),
        darkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b })),
        trunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        crownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true })),

        signs: {
            cityHall: makeSignMats('עירייה', '#1e293b', '#f5f0e6'),
            police: makeSignMats('משטרה', '#1d4ed8', '#ffffff', '#1d4ed8'),
            fire: makeSignMats('כיבוי אש', '#b91c1c', '#ffffff', '#b91c1c'),
            hospital: makeSignMats('בית חולים', '#1e293b', '#ffffff'),
            courthouse: makeSignMats('בית משפט', '#1e293b', '#f5f0e6'),
            library: makeSignMats('ספרייה עירונית', '#1e293b', '#f5f0e6'),
            school: makeSignMats('בית ספר', '#1e293b', '#f5f0e6'),
            community: makeSignMats('מרכז קהילתי', '#1e293b', '#f5f0e6')
        }
    };
    return cachedAssets;
}

function addCivicBuilding(group, colliders, x, z, w, h, d, mat, signMats, a) {
    addPart(group, a.box, mat, x, h * 0.5, z, w, h, d);
    addPart(group, a.box, a.trimMat, x, h + 0.3, z, w + 0.6, 0.6, d + 0.6);
    addPart(group, a.box, a.roofMat, x, h + 0.65, z, w - 1.2, 0.15, d - 1.2);
    if (signMats) {
        addPart(group, a.box, signMats, x, h - 1.35, z + d * 0.5 + 0.12, Math.min(w * 0.58, 13), 1.9, 0.22);
    }
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.7) * 0.5, z),
        new THREE.Vector3(w, h + 0.7, d)
    ));
}

function addVehicle(group, colliders, x, z, bodyMat, stripeMat, isTruck, a) {
    const h = isTruck ? 1.85 : 1.0, len = isTruck ? 5.6 : 4.2, w = isTruck ? 2.2 : 1.85;
    addPart(group, a.box, bodyMat, x, h * 0.5 + 0.3, z, w, h, len);
    addPart(group, a.box, stripeMat, x, h * 0.5 + 0.3, z, w + 0.06, 0.26, len + 0.04);
    addPart(group, a.box, a.glassMat, x, h + 0.15, z + len * 0.24, w * 0.85, 0.48, 1.1);
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.4) * 0.5, z),
        new THREE.Vector3(w + 0.2, h + 0.4, len + 0.2)
    ));
}

function addTrees(group, bx, bz, spots, a) {
    spots.forEach(([tx, tz]) => {
        addPart(group, a.trunkGeo, a.trunkMat, bx + tx, 1.0, bz + tz, 1, 1, 1);
        addPart(group, a.crownGeo, a.crownMat, bx + tx, 2.85, bz + tz, 1, 1, 1);
    });
}

function getCivicRole(gx, gz) {
    let minGx = gx, minGz = gz;
    while (minGx > -23 && MapData.getRegionAt(minGx - 1, gz) === 'civic') minGx--;
    while (minGz > -23 && MapData.getRegionAt(gx, minGz - 1) === 'civic') minGz--;
    const dx = gx - minGx, dz = gz - minGz;

    // מיפוי מותאם לתמונה: פארק מרכזי (1,1) וסביבו מוסדות הציבור
    if (dx === 1 && dz === 1) return 'centralPark';
    if (dx === 1 && dz === 0) return 'cityHall';
    if (dx === 0 && dz === 0) return 'police';
    if (dx === 2 && dz === 0) return 'fire';
    if (dx === 0 && dz === 1) return 'hospital';
    if (dx === 2 && dz === 1) return 'courthouse';
    if (dx === 1 && dz === 2) return 'library';
    if (dx === 0 && dz === 2) return 'school';
    if (dx === 2 && dz === 2) return 'community';
    return ((dx + dz * 3) % 2 === 0) ? 'library' : 'community';
}

export function buildCivicSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAssets();
    const role = getCivicRole(gx, gz);

    // בסיס אבן מרוצפת בהירה ואחידה לכל הרובע
    addPart(group, a.plane, a.pavingMat, bx, 0.05, bz, 75, 1, 75).rotation.x = -Math.PI / 2;

    if (role === 'centralPark') {
        // הפארק המרכזי עם מדשאות, שבילים מצטלבים ומזרקה עגולה כמו בתמונה
        addPart(group, a.plane, a.grassMat, bx, 0.07, bz, 64, 1, 64).rotation.x = -Math.PI / 2;
        addPart(group, a.plane, a.pavingMat, bx, 0.08, bz, 64, 1, 7).rotation.x = -Math.PI / 2;
        addPart(group, a.plane, a.pavingMat, bx, 0.08, bz, 7, 1, 64).rotation.x = -Math.PI / 2;
        addPart(group, a.cyl, a.trimMat, bx, 0.25, bz, 9.5, 0.4, 9.5);
        addPart(group, a.cyl, a.waterMat, bx, 0.46, bz, 8.4, 0.06, 8.4);
        addPart(group, a.cyl, a.trimMat, bx, 1.1, bz, 1.4, 1.4, 1.4);
        addTrees(group, bx, bz, [[-18, -18], [18, -18], [-18, 18], [18, 18], [-12, 10], [12, -10]], a);
        return;
    }

    // מסגרת גינון ירוקה אחידה סביב כל מבנה ציבורי
    addPart(group, a.plane, a.grassMat, bx, 0.06, bz + 28, 66, 1, 7).rotation.x = -Math.PI / 2;
    addTrees(group, bx, bz, [[-28, 28], [28, 28], [-28, -24], [28, -24]], a);

    if (role === 'cityHall') {
addCivicBuilding(group, colliders, bx, bz - 10, 32, 11.5, 16, a.stoneMat, a.signs.cityHall, a);
addCivicBuilding(group, colliders, bx - 19, bz - 8, 9, 8.5, 14, a.stoneMat, null, a);
addCivicBuilding(group, colliders, bx + 19, bz - 8, 9, 8.5, 14, a.stoneMat, null, a);
addPart(group, a.cyl, a.trimMat, bx, 0.25, bz + 12, 7.5, 0.4, 7.5);
addPart(group, a.cyl, a.waterMat, bx, 0.46, bz + 12, 6.6, 0.06, 6.6);
} else if (role === 'police') {
addCivicBuilding(group, colliders, bx, bz - 10, 34, 9.5, 16, a.policeMat, a.signs.police, a);
addPart(group, a.plane, a.asphaltMat, bx - 4, 0.07, bz + 11, 24, 1, 14).rotation.x = -Math.PI / 2;
[-11, -4, 3].forEach(ox => addVehicle(group, colliders, bx + ox, bz + 11, a.whiteMat, a.blueMat, false, a));
// תורן דגל ישראל כמו בתמונה
addPart(group, a.cyl, a.trimMat, bx + 22, 5.5, bz - 6, 0.12, 11, 0.12);
addPart(group, a.box, a.flagMat, bx + 24.2, 9.8, bz - 6, 4.2, 2.5, 0.08);
} else if (role === 'fire') {
addCivicBuilding(group, colliders, bx - 4, bz - 10, 32, 9.2, 16, a.fireMat, a.signs.fire, a);
addCivicBuilding(group, colliders, bx + 18, bz - 12, 7, 17.5, 7, a.stoneMat, null, a);
addPart(group, a.plane, a.helipadMat, bx + 4, 9.95, bz - 10, 10, 1, 10).rotation.x = -Math.PI / 2;
[-12, -4, 4].forEach(ox => addVehicle(group, colliders, bx + ox, bz + 10, a.redMat, a.whiteMat, true, a));
} else if (role === 'hospital') {
addCivicBuilding(group, colliders, bx, bz - 10, 38, 13.0, 17, a.hospMat, a.signs.hospital, a);
addPart(group, a.box, a.redMat, bx - 12, 10.6, bz - 1.3, 0.9, 2.8, 0.2);
addPart(group, a.box, a.redMat, bx - 12, 10.6, bz - 1.3, 2.8, 0.9, 0.2);
addPart(group, a.plane, a.helipadMat, bx - 8, 13.75, bz - 10, 10, 1, 10).rotation.x = -Math.PI / 2;
[-4, 3, 10].forEach(ox => addVehicle(group, colliders, bx + ox, bz + 10, a.whiteMat, a.orangeMat, false, a));
} else if (role === 'courthouse') {
addCivicBuilding(group, colliders, bx, bz - 10, 36, 12.0, 16, a.stoneMat, a.signs.courthouse, a);
[-9, -4.5, 0, 4.5, 9].forEach(ox => addPart(group, a.cyl, a.trimMat, bx + ox, 4.8, bz - 1.6, 0.55, 9.2, 0.55));
} else if (role === 'library') {
addCivicBuilding(group, colliders, bx, bz - 10, 34, 10.0, 16, a.stoneMat, a.signs.library, a);
addPart(group, a.box, a.glassMat, bx, 4.4, bz - 1.8, 16, 6.8, 0.3);
} else if (role === 'school') {
addCivicBuilding(group, colliders, bx, bz - 12, 34, 8.2, 14, a.stoneMat, a.signs.school, a);
addPart(group, a.plane, a.courtFloorMat, bx, 0.07, bz + 10, 24, 1, 14).rotation.x = -Math.PI / 2;
} else {
addCivicBuilding(group, colliders, bx, bz - 10, 34, 9.0, 16, a.stoneMat, a.signs.community, a);
addPart(group, a.box, a.glassMat, bx, 4.2, bz - 1.8, 14, 6.2, 0.3);
}
}

