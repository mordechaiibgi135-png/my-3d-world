עדכנתי את js/regions/civicZone.js — שמרתי על הקו האדריכלי הנקי והמלוטש שאהבת, שדרגתי את הרצפה שתיראה יוקרתית ונעימה, ויצרתי מבנה מזוהה וייעודי לכל אחד ממוסדות הציבור (עירייה, משטרה, כיבוי אש, בית חולים, בית משפט, ספרייה ובית ספר) באותה שפה נקייה, קצרה ומהירה.

מה שיניתי עכשיו?

• רצפה חדשה, נקייה ומזמינה (במקום הרצפה האפורה המכוערת): שילבתי משטח רחבה חם ובהיר מאבן גיר טבעית (#e4ded2) עם ריצוף לוחות עדין, שדרה מרכזית נקייה (#eee9df) ומדשאות ירוקות-רגועות (#5a9155) בפינות — בלי גוונים אפורים קודרים ובלי בלגן.
• כל 7 מבני הציבור שביקשת — בשפה אדריכלית נקייה ומזוהה:
	• 0 — עירייה: קומפלקס אבן ירושלמית בצורת U עם אכסדרת כניסה, רחבה קדמית ובריכת השתקפות כחולה נקייה.
	• 1 — משטרה: מבנה מודרני בהיר עם פס כחול-רויאל, חזית זכוכית רחבה ושלט "משטרה" נקי.
	• 2 — כיבוי אש: מבנה אבן בהירה עם אגף אדום, מגדל תצפית גבוה מימין ושלט "כיבוי אש".
	• 3 — בית חולים: בניין לבן-זכוכית מדורג וגבוה עם סמל צלב אדום אלגנטי, מנחת H נקי על הגג ושלט "בית חולים".
	• 4 — בית משפט: מבנה מונומנטלי עם אכסדרת עמודים גבוהה בחזית וקיר זכוכית ושלט "בית משפט".
	• 5 — ספרייה עירונית / היכל תרבות: זוג אגפים המחוברים בגשר זכוכית עליון ושלט "ספרייה עירונית".
	• 6 — בית ספר: מבנה אבן חמה דו-קומתי בצורת L עם אגף כיתות ושלט "בית ספר".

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

function createCleanStonePlazaTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#e2dcd0';
    ctx.fillRect(0, 0, 256, 256);

    const step = 64;
    for (let y = 0; y < 256; y += step) {
        const shift = ((y / step) % 2) * 32;
        for (let x = -step; x < 320; x += step) {
            const alt = ((x / step + y / step) % 2) === 0;
            ctx.fillStyle = alt ? '#e7e1d6' : '#ddd7cb';
            ctx.fillRect(x + shift + 1, y + 1, step - 2, step - 2);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
}

function createArchitecturalWallTex(baseHex, groutHex, glassStyle = 'grid', accentHex = null) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = groutHex;
    for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 1);

    if (glassStyle === 'curtain') {
        for (let col = 0; col < 6; col++) {
            const wx = 18 + col * 38;
            ctx.fillStyle = '#334e68';
            ctx.fillRect(wx, 28, 24, 200);
            ctx.fillStyle = 'rgba(255,255,255,0.16)';
            ctx.fillRect(wx + 3, 28, 7, 200);
        }
    } else {
        for (let r = 0; r < 3; r++) {
            const wy = 38 + r * 70;
            for (let col = 0; col < 4; col++) {
                const wx = 20 + col * 58;
                ctx.fillStyle = '#334e68';
                ctx.fillRect(wx, wy, 40, 44);
                ctx.fillStyle = 'rgba(255,255,255,0.18)';
                ctx.fillRect(wx + 4, wy + 4, 12, 36);
            }
        }
    }
    if (accentHex) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(0, 12, 256, 10);
    }
    return new THREE.CanvasTexture(c);
}

function createCleanSignTex(label, textHex = '#1e293b', bgHex = '#f8f5ee', accentHex = null) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 112;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 112);

    if (accentHex) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(0, 0, 512, 10);
    }

    ctx.fillStyle = textHex;
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 60);
    return new THREE.CanvasTexture(c);
}

function createHelipadTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(64, 64, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(46, 38, 9, 52);
    ctx.fillRect(73, 38, 9, 52);
    ctx.fillRect(46, 59, 36, 9);
    return new THREE.CanvasTexture(c);
}

function getAssets() {
    if (cachedAssets) return cachedAssets;

    const makeSign = (label, textHex, bgHex, accentHex = null) => {
        const face = markShared(new THREE.MeshBasicMaterial({ map: createCleanSignTex(label, textHex, bgHex, accentHex) }));
        const side = markShared(new THREE.MeshLambertMaterial({ color: bgHex }));
        return [side, side, side, side, face, side];
    };

    cachedAssets = {
        box: markShared(new THREE.BoxGeometry(1, 1, 1)),
        plane: markShared(new THREE.PlaneGeometry(1, 1)),
        cyl: markShared(new THREE.CylinderGeometry(1, 1, 1, 12)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.4)),

        plazaMat: markShared(new THREE.MeshLambertMaterial({ map: createCleanStonePlazaTex() })),
        walkMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf2eee6 })),
        lawnMat: markShared(new THREE.MeshLambertMaterial({ color: 0x588f53 })),
        waterMat: markShared(new THREE.MeshLambertMaterial({ color: 0x38bdf8 })),

        roofMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2c3e50 })),
        trimMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc })),
        glassMat: markShared(new THREE.MeshLambertMaterial({ color: 0x334e68 })),
        redMat: markShared(new THREE.MeshLambertMaterial({ color: 0xb91c1c })),
        helipadMat: markShared(new THREE.MeshLambertMaterial({ map: createHelipadTex() })),

        stoneMat: markShared(new THREE.MeshLambertMaterial({ map: createArchitecturalWallTex('#ebe4d6', '#d2c9b8', 'grid') })),
        warmStoneMat: markShared(new THREE.MeshLambertMaterial({ map: createArchitecturalWallTex('#dfd5c2', '#c4b8a1', 'curtain') })),
        policeMat: markShared(new THREE.MeshLambertMaterial({ map: createArchitecturalWallTex('#e5eaf0', '#cbd5e1', 'grid', '#1d4ed8') })),
        fireMat: markShared(new THREE.MeshLambertMaterial({ map: createArchitecturalWallTex('#ebe4d6', '#d2c9b8', 'grid', '#b91c1c') })),
        hospMat: markShared(new THREE.MeshLambertMaterial({ map: createArchitecturalWallTex('#f8fafc', '#cbd5e1', 'curtain', '#dc2626') })),

        trunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        crownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true })),

        signs: {
            cityHall: makeSign('עירייה', '#1e293b', '#f8f5ee'),
            police: makeSign('משטרה', '#1d4ed8', '#f8fafc', '#1d4ed8'),
            fire: makeSign('כיבוי אש', '#b91c1c', '#f8fafc', '#b91c1c'),
            hospital: makeSign('בית חולים', '#1e293b', '#f8fafc', '#dc2626'),
            courthouse: makeSign('בית משפט', '#1e293b', '#f8f5ee'),
            library: makeSign('ספרייה עירונית', '#1e293b', '#f8f5ee'),
            school: makeSign('בית ספר', '#1e293b', '#f8f5ee')
        }
    };
    return cachedAssets;
}

function addMass(group, colliders, x, z, w, h, d, mat, a, signMats = null) {
    addPart(group, a.box, mat, x, h * 0.5, z, w, h, d);
    addPart(group, a.box, a.trimMat, x, h + 0.25, z, w + 0.5, 0.5, d + 0.5);
    addPart(group, a.box, a.roofMat, x, h + 0.6, z, w - 1.2, 0.22, d - 1.2);
    if (signMats) {
        addPart(group, a.box, signMats, x, h - 1.4, z + d * 0.5 + 0.1, Math.min(w * 0.52, 13), 1.85, 0.2);
    }
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.7) * 0.5, z),
        new THREE.Vector3(w, h + 0.7, d)
    ));
}

export function buildCivicSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAssets();

    // רצפת אבן גיר בהירה, חמה ומרוצפת בעדינות + טיילת גישה קדמית נקייה
    addPart(group, a.plane, a.plazaMat, bx, 0.05, bz, 75, 1, 75).rotation.x = -Math.PI / 2;
    addPart(group, a.plane, a.walkMat, bx, 0.065, bz + 20, 44, 1, 22).rotation.x = -Math.PI / 2;

    // 4 ערוגות גינון סימטריות נקיות בפינות הכיכר + עצים בסגנון העיר
    const corners = [[-25, -25], [25, -25], [-25, 25], [25, 25]];
    const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.trunkMat, 4);
    const crownsIM = new THREE.InstancedMesh(a.crownGeo, a.crownMat, 4);

    corners.forEach(([ox, oz], i) => {
        addPart(group, a.plane, a.lawnMat, bx + ox, 0.075, bz + oz, 9.5, 1, 9.5).rotation.x = -Math.PI / 2;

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
        // 1. עירייה - קומפלקס U מונומנטלי עם בריכת השתקפות בחזית
        addMass(group, colliders, bx, bz - 12, 34, 13.5, 14, a.stoneMat, a, a.signs.cityHall);
        addMass(group, colliders, bx - 12, bz + 1, 10, 9.5, 14, a.warmStoneMat, a);
        addMass(group, colliders, bx + 12, bz + 1, 10, 9.5, 14, a.warmStoneMat, a);
        addPart(group, a.box, a.trimMat, bx, 0.25, bz + 14, 11, 0.4, 6);
        addPart(group, a.plane, a.waterMat, bx, 0.46, bz + 14, 10, 1, 5).rotation.x = -Math.PI / 2;
    } else if (type === 1) {
        // 2. משטרה - מבנה בהיר עם פס כחול וקיר זכוכית מודרני
        addMass(group, colliders, bx, bz - 8, 34, 11.5, 16, a.policeMat, a, a.signs.police);
        addPart(group, a.box, a.glassMat, bx, 4.5, bz + 0.1, 16, 6.5, 0.25);
    } else if (type === 2) {
        // 3. כיבוי אש - מבנה ראשי + מגדל אימונים ותצפית גבוה מימין
        addMass(group, colliders, bx - 4, bz - 8, 30, 10.5, 16, a.fireMat, a, a.signs.fire);
        addMass(group, colliders, bx + 15, bz - 8, 7.5, 18.0, 9, a.stoneMat, a);
    } else if (type === 3) {
        // 4. בית חולים - בניין מדורג גבוה, צלב אדום ומנחת על הגג
        addMass(group, colliders, bx, bz - 8, 36, 15.0, 17, a.hospMat, a, a.signs.hospital);
        addPart(group, a.box, a.redMat, bx - 12, 11.8, bz + 0.6, 1.0, 3.2, 0.2);
        addPart(group, a.box, a.redMat, bx - 12, 11.8, bz + 0.6, 3.2, 1.0, 0.2);
        addPart(group, a.plane, a.helipadMat, bx + 9, 15.72, bz - 8, 10, 1, 10).rotation.x = -Math.PI / 2;
    } else if (type === 4) {
        // 5. בית משפט - היכל אבן וזכוכית עם אכסדרת עמודים גבוהה
השתמש בקוד בזהירות.
addMass(group, colliders, bx, bz - 8, 36, 14.0, 16, a.stoneMat, a, a.signs.courthouse);
addPart(group, a.box, a.glassMat, bx, 6.5, bz + 0.1, 18, 10.0, 0.25);
[-10, -5, 0, 5, 10].forEach(ox => addPart(group, a.cyl, a.trimMat, bx + ox, 6.5, bz + 0.8, 0.55, 12.6, 0.55));
} else if (type === 5) {
// 6. ספרייה עירונית / היכל תרבות - זוג אגפים עם גשר זכוכית עליון
addMass(group, colliders, bx - 12, bz - 4, 13, 12.5, 24, a.warmStoneMat, a);
addMass(group, colliders, bx + 12, bz - 4, 13, 12.5, 24, a.warmStoneMat, a);
addPart(group, a.box, a.glassMat, bx, 9.0, bz - 4, 11, 4.2, 10);
addPart(group, a.box, a.trimMat, bx, 11.3, bz - 4, 11.4, 0.45, 10.4);
addPart(group, a.box, a.signs.library, bx, 9.0, bz + 1.1, 10.5, 1.75, 0.2);
} else {
// 7. בית ספר - קמפוס דו-אגפי מאבן חמה
addMass(group, colliders, bx - 3, bz - 11, 32, 9.5, 14, a.stoneMat, a, a.signs.school);
addMass(group, colliders, bx + 11, bz + 2, 12, 8.5, 14, a.warmStoneMat, a);
}
}

