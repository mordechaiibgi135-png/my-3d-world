import * as THREE from 'three';

let cachedVillaAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createYardGroundTex(hasPool = false) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    // דשא מטופח בגווני ירוק טבעיים
    ctx.fillStyle = '#4e8a35';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 32) {
        ctx.fillStyle = (y / 32) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
        ctx.fillRect(0, y, size, 32);
    }

    // שביל אבן מרוצף מהחזית לדלת
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(112, 165, 32, 91);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    for (let py = 175; py < 256; py += 16) {
        ctx.beginPath(); ctx.moveTo(112, py); ctx.lineTo(144, py); ctx.stroke();
    }

    // בריכת שחייה מרוצפת דק עץ בחצר האחורית (בחלק מהמגרשים)
    if (hasPool) {
        ctx.fillStyle = '#9c6f44';
        ctx.fillRect(62, 18, 132, 64);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(70, 24, 116, 52);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(74, 28, 108, 44);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(105, 50, 12, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(148, 48, 9, 0, Math.PI * 2); ctx.stroke();
    }

    // מסגרת שיחים ירוקה עדינה סביב המגרש
    ctx.strokeStyle = '#2d5a27';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, size - 10, size - 10);

    const tex = new THREE.CanvasTexture(c);
    return tex;
}

function createVillaFacadeTex(wallHex, trimHex, stoneHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 128);

    // הצללה מתחת לגג
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.fillRect(0, 0, 256, 10);

    // חיפוי אבן בחלק התחתון
    ctx.fillStyle = stoneHex;
    ctx.fillRect(0, 96, 256, 32);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.lineWidth = 1.5;
    for (let y = 96; y < 128; y += 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }

    const drawWindow = (wx, wy, ww, wh) => {
        // תריסים בצדדים
        ctx.fillStyle = trimHex;
        ctx.fillRect(wx - 10, wy, 8, wh);
        ctx.fillRect(wx + ww + 2, wy, 8, wh);

        // מסגרת וחלון זכוכית
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
        ctx.fillRect(wx + 2, wy + 2, ww * 0.45, wh - 4);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
    };

    drawWindow(28, 28, 42, 42);
    drawWindow(186, 28, 42, 42);

    // דלת כניסה מעץ עם מסגרת אבן ופנס קטן
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(106, 44, 44, 84);
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(110, 48, 36, 80);
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(128, 36, 3.5, 0, Math.PI * 2); ctx.fill();

    return new THREE.CanvasTexture(c);
}
function createRoofTilesTex(baseHex, lineHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = lineHex;
    for (let y = 0; y < 128; y += 14) {
        ctx.fillRect(0, y + 12, 128, 2);
        for (let x = ((y / 14) % 2) * 8; x < 128; x += 16) {
            ctx.fillRect(x, y, 1.5, 12);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const pyramidRoofGeo = markShared(new THREE.ConeGeometry(0.75, 1, 4));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.2, 0.32, 2.2, 6));
    const crownGeo = markShared(new THREE.SphereGeometry(1.5, 8, 8));

    const yardNormalMat = markShared(new THREE.MeshLambertMaterial({ map: createYardGroundTex(false) }));
    const yardPoolMat = markShared(new THREE.MeshLambertMaterial({ map: createYardGroundTex(true) }));

    const facadeMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#fdfbf7', '#475569', '#d6c7b2') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#fef3c7', '#78350f', '#c7b299') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#f1f5f9', '#1e3a8a', '#94a3b8') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#fae8ff', '#581c87', '#d6c7b2') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#ecfdf5', '#14532d', '#cbd5e1') }))
    ];

    const roofMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createRoofTilesTex('#b91c1c', '#7f1d1d') })),
        markShared(new THREE.MeshLambertMaterial({ map: createRoofTilesTex('#9a3412', '#431407') })),
        markShared(new THREE.MeshLambertMaterial({ map: createRoofTilesTex('#334155', '#0f172a') }))
    ];

    const flatRoofMat = markShared(new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3317 }));
    const foliageMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2d6a4f, flatShading: true }));

    cachedVillaAssets = {
        unitBox, unitPlane, pyramidRoofGeo, trunkGeo, crownGeo,
        yardNormalMat, yardPoolMat, facadeMats, roofMats, flatRoofMat, trunkMat, foliageMat
    };
    return cachedVillaAssets;
}

function addCleanVilla(group, colliders, cx, cz, rotY, styleIdx, roofIdx, hasPool, isTwoStory, a) {
    const plot = new THREE.Group();
    plot.position.set(cx, 0, cz);
    plot.rotation.y = rotY;

    // משטח חצר מוטקסטר (דשא + שביל אבן + בריכה בחלק מהמגרשים)
    const yard = new THREE.Mesh(a.unitPlane, hasPool ? a.yardPoolMat : a.yardNormalMat);
    yard.scale.set(28, 28, 1);
    yard.rotation.x = -Math.PI / 2;
    yard.position.y = 0.06;
    plot.add(yard);

    // קומת קרקע נקייה ומפרופורציונלית
    const w = 11.5, h1 = 4.2, d = 9.0;
    const floor1 = new THREE.Mesh(a.unitBox, a.facadeMats[styleIdx]);
    floor1.scale.set(w, h1, d);
    floor1.position.set(0, h1 * 0.5, 1.5);
    plot.add(floor1);

    if (isTwoStory) {
        // קומה שנייה מדורגת + גג רעפים
        const h2 = 3.4;
        const floor2 = new THREE.Mesh(a.unitBox, a.facadeMats[(styleIdx + 1) % 5]);
        floor2.scale.set(w * 0.78, h2, d * 0.82);
        floor2.position.set(0, h1 + h2 * 0.5, 1.0);

        const roof = new THREE.Mesh(a.pyramidRoofGeo, a.roofMats[roofIdx]);
        roof.scale.set(w * 0.92, 2.2, d * 0.96);
        roof.position.set(0, h1 + h2 + 1.1, 1.0);
        roof.rotation.y = Math.PI * 0.25;
        plot.add(floor2, roof);
    } else if (roofIdx === -1) {
        // וילה מודרנית עם גג שטוח וקרניז נקי
        const cornice = new THREE.Mesh(a.unitBox, a.flatRoofMat);
        cornice.scale.set(w + 0.8, 0.35, d + 0.8);
        cornice.position.set(0, h1 + 0.17, 1.5);
        plot.add(cornice);
    } else {
        // גג רעפים קלאסי מעל קומה אחת
        const roof = new THREE.Mesh(a.pyramidRoofGeo, a.roofMats[roofIdx]);
        roof.scale.set(w * 1.12, 2.4, d * 1.12);
        roof.position.set(0, h1 + 1.2, 1.5);
        roof.rotation.y = Math.PI * 0.25;
        plot.add(roof);
    }

    // עץ נוי בודד בפינת החצר הקדמית
    const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
    trunk.position.set(-8.8, 1.1, 8.8);
    const crown = new THREE.Mesh(a.crownGeo, a.foliageMat);
    crown.position.set(-8.8, 2.8, 8.8);
    plot.add(trunk, crown);

    group.add(plot);
    colliders.push(new THREE.Box3(
        new THREE.Vector3(cx - 6.2, 0, cz - 6.2),
        new THREE.Vector3(cx + 6.2, isTwoStory ? 7.6 : 4.5, cz + 6.2)
    ));
}
export function buildVillasSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    // 5 וריאציות משבצת קבועות ומסודרות ברחבי השכונה
    const slotVariant = Math.abs(gx + gz * 2 + 15) % 5;

    const plots = [
        { ox: -15.5, oz: -15.5, rot: 0 },
        { ox: 15.5,  oz: -15.5, rot: 0 },
        { ox: -15.5, oz: 15.5,  rot: Math.PI },
        { ox: 15.5,  oz: 15.5,  rot: Math.PI }
    ];

    plots.forEach((p, i) => {
        const cx = bx + p.ox;
        const cz = bz + p.oz;

        if (slotVariant === 0) {
            // משבצת 1: וילות קלאסיות חד-קומתיות עם גגות טרקוטה
            addCleanVilla(group, colliders, cx, cz, p.rot, (i + idx) % 5, 0, i % 2 === 0, false, a);
        } else if (slotVariant === 1) {
            // משבצת 2: וילות דו-קומתיות מרווחות עם בריכות
            addCleanVilla(group, colliders, cx, cz, p.rot, (i + 1) % 5, 1, true, true, a);
        } else if (slotVariant === 2) {
            // משבצת 3: וילות מודרניות (גג שטוח)
            addCleanVilla(group, colliders, cx, cz, p.rot, 2, -1, i === 1 || i === 2, false, a);
        } else if (slotVariant === 3) {
            // משבצת 4: שילוב וילות קלאסיות ודו-קומתיות עם גגות צפחה
            addCleanVilla(group, colliders, cx, cz, p.rot, (i + 3) % 5, 2, i % 2 === 1, i % 2 === 0, a);
        } else {
            // משבצת 5: רובע יוקרה מעורב (מודרני + דו-קומתי)
            addCleanVilla(group, colliders, cx, cz, p.rot, (i + 2) % 5, i % 2 === 0 ? -1 : 0, true, i % 2 === 1, a);
        }
    });
}
