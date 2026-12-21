import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedAmuseAssets = null;
const _tempPos = new THREE.Vector3();
const _tempTangent = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createParkPlazaTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#fde68a';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillRect(128, 128, 128, 128);

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 124, 124);
    ctx.strokeRect(130, 130, 124, 124);

    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
    [64, 192].forEach(cx => {
        ctx.beginPath();
        ctx.arc(cx, cx, 18, 0, Math.PI * 2);
        ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createCarnivalStripeTex(c1, c2) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 128; x += 16) {
        ctx.fillStyle = (x / 16) % 2 === 0 ? c1 : c2;
        ctx.fillRect(x, 0, 16, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function getAmuseAssets() {
    if (cachedAmuseAssets) return cachedAmuseAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 10));
    const sphereGeo = markShared(new THREE.SphereGeometry(1, 8, 8));
    const coneGeo = markShared(new THREE.ConeGeometry(1, 1, 8));

    const plazaMat = markShared(new THREE.MeshLambertMaterial({ map: createParkPlazaTex() }));
    const circusTentMat = markShared(new THREE.MeshLambertMaterial({ map: createCarnivalStripeTex('#ef4444', '#fef08a') }));
    const boothAwningMat = markShared(new THREE.MeshLambertMaterial({ map: createCarnivalStripeTex('#2563eb', '#ffffff') }));

    const steelMat = markShared(new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
    const darkSteelMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const goldMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
    const redMat = markShared(new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
    const blueMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2563eb }));
    const purpleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x7e22ce }));
    const whiteMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
    const creamMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfef3c7 }));
    const woodDeckMat = markShared(new THREE.MeshLambertMaterial({ color: 0xb08968 }));
    const woodShipMat = markShared(new THREE.MeshLambertMaterial({ color: 0x78350f }));
    const darkWoodMat = markShared(new THREE.MeshLambertMaterial({ color: 0x451a03 }));
    const foliageMat = markShared(new THREE.MeshLambertMaterial({ color: 0x16a34a, flatShading: true }));
    const cyanMat = markShared(new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
    const pinkLightMat = markShared(new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    const warmBulbMat = markShared(new THREE.MeshBasicMaterial({ color: 0xfef08a }));

    const cartMats = [redMat, blueMat, goldMat, purpleMat];

    cachedAmuseAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, coneGeo, plazaMat, circusTentMat, boothAwningMat,
        steelMat, darkSteelMat, goldMat, redMat, blueMat, purpleMat, whiteMat, creamMat,
        woodDeckMat, woodShipMat, darkWoodMat, foliageMat, cyanMat, pinkLightMat, warmBulbMat, cartMats
    };
    return cachedAmuseAssets;
}
function addParkBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) {
        colliders.push(new THREE.Box3(
            new THREE.Vector3(x - w * 0.5, y - h * 0.5, z - d * 0.5),
            new THREE.Vector3(x + w * 0.5, y + h * 0.5, z + d * 0.5)
        ));
    }
}

// גדר/חומת קרנבל אוטומטית בגבולות פארק השעשועים (עם פתח כניסה מרכזי ומקושט)
function addParkBorderFence(group, colliders, x, z, isEW, hasGate, a) {
    const sections = hasGate
        ? [{ off: -18, len: 22 }, { off: 18, len: 22 }]
        : [{ off: -15.5, len: 29 }, { off: 15.5, len: 29 }];

    sections.forEach(sec => {
        const sx = isEW ? x + sec.off : x;
        const sz = isEW ? z : z + sec.off;
        const w = isEW ? sec.len : 0.7;
        const d = isEW ? 0.7 : sec.len;

        // בסיס לבנים נמוך + סורג מתכת + קורת זהב עליונה
        addParkBox(group, colliders, a.unitBox, sx, 0.45, sz, w, 0.9, d, a.redMat, true);
        addParkBox(group, colliders, a.unitBox, sx, 1.45, sz, isEW ? sec.len : 0.18, 1.1, isEW ? 0.18 : sec.len, a.darkSteelMat, false);
        addParkBox(group, colliders, a.unitBox, sx, 2.05, sz, isEW ? sec.len : 0.35, 0.2, isEW ? 0.35 : sec.len, a.goldMat, false);

        // עמודי גבול עם כדורי זהב בראשם
        const postOffsets = [-sec.len * 0.5, 0, sec.len * 0.5];
        postOffsets.forEach(po => {
            const px = isEW ? sx + po : sx;
            const pz = isEW ? sz : sz + po;
            addParkBox(group, colliders, a.unitBox, px, 1.25, pz, 1.1, 2.5, 1.1, a.whiteMat, false);
            const finial = new THREE.Mesh(a.sphereGeo, a.goldMat);
            finial.scale.set(0.45, 0.45, 0.45);
            finial.position.set(px, 2.75, pz);
            group.add(finial);
        });
    });

    // קשת כניסה חגיגית אם יש שער
    if (hasGate) {
        [-6.5, 6.5].forEach(go => {
            const gx = isEW ? x + go : x;
            const gz = isEW ? z : z + go;
            addParkBox(group, colliders, a.unitBox, gx, 2.6, gz, 1.4, 5.2, 1.4, a.redMat, true);
            const cap = new THREE.Mesh(a.coneGeo, a.goldMat);
            cap.scale.set(1.1, 1.4, 1.1);
            cap.position.set(gx, 5.9, gz);
            group.add(cap);
        });
        addParkBox(group, colliders, a.unitBox, x, 5.0, z, isEW ? 14.5 : 1.1, 0.9, isEW ? 1.1 : 14.5, a.circusTentMat, false);
    }
}

// אלמנטים מפוזרים ברחבי הפארק: ספסלים, עמודי תאורת קרנבל, פחים ועצי נוי באדניות
function addParkDecorations(group, bx, bz, seed, a) {
    const corners = [
        [-24, -24, 0],
        [24, -24, Math.PI / 2],
        [-24, 24, -Math.PI / 2],
        [24, 24, Math.PI]
    ];

    corners.forEach(([ox, oz, rot], i) => {
        const px = bx + ox;
        const pz = bz + oz;

        // עמוד תאורת יריד עם נורה זוהרת
        const pole = new THREE.Mesh(a.cylGeo, a.darkSteelMat);
        pole.scale.set(0.16, 4.4, 0.16);
        pole.position.set(px, 2.2, pz);
        const bulb = new THREE.Mesh(a.sphereGeo, a.warmBulbMat);
        bulb.scale.set(0.42, 0.42, 0.42);
        bulb.position.set(px, 4.6, pz);
        group.add(pole, bulb);

        // ספסל פארק צבעוני ליד העמוד
        const benchG = new THREE.Group();
        benchG.position.set(px + (ox > 0 ? -3.2 : 3.2), 0, pz);
        benchG.rotation.y = rot;
        const seat = new THREE.Mesh(a.unitBox, a.woodDeckMat);
        seat.scale.set(2.8, 0.14, 0.9); seat.position.y = 0.55;
        const back = new THREE.Mesh(a.unitBox, a.redMat);
        back.scale.set(2.8, 0.6, 0.12); back.position.set(0, 0.9, -0.38);
        const legL = new THREE.Mesh(a.unitBox, a.darkSteelMat);
        legL.scale.set(0.18, 0.55, 0.85); legL.position.set(-1.1, 0.27, 0);
        const legR = legL.clone(); legR.position.x = 1.1;
        benchG.add(seat, back, legL, legR);
        group.add(benchG);

        // אדנית עץ עגולה עם עץ נוי ירוק (ב-2 פינות לסירוגין)
        if ((i + Math.floor(seed * 10)) % 2 === 0) {
            const tx = bx + (ox > 0 ? ox - 1.5 : ox + 1.5);
            const tz = bz + (oz > 0 ? oz - 4.2 : oz + 4.2);
            const planter = new THREE.Mesh(a.cylGeo, a.redMat);
            planter.scale.set(1.2, 0.65, 1.2); planter.position.set(tx, 0.32, tz);
            const trunk = new THREE.Mesh(a.cylGeo, a.darkWoodMat);
            trunk.scale.set(0.22, 2.2, 0.22); trunk.position.set(tx, 1.5, tz);
            const crown = new THREE.Mesh(a.sphereGeo, a.foliageMat);
            crown.scale.set(1.6, 1.4, 1.6); crown.position.set(tx, 3.0, tz);
            group.add(planter, trunk, crown);
        }
    });
}
// 1. גלגל ענק ריאליסטי (34 מטר גובה) עם רציף עלייה וקרונות מאוזנים בתנועה
function addGiantFerrisWheel(group, colliders, animations, bx, bz, a) {
    addParkBox(group, colliders, a.unitBox, bx, 0.5, bz, 25, 1.0, 17, a.blueMat);
    addParkBox(group, colliders, a.unitBox, bx, 1.15, bz, 16, 0.3, 12, a.woodDeckMat, false);

    for (let s = 0; s < 3; s++) {
        addParkBox(group, colliders, a.unitBox, bx, 0.2 + s * 0.3, bz + 9.2 - s * 0.6, 6.0, 0.3, 0.8, a.steelMat, false);
    }

    [-6.2, 6.2].forEach(oz => {
        const legL = new THREE.Mesh(a.unitBox, a.steelMat);
        legL.scale.set(1.0, 21.5, 1.0); legL.position.set(bx - 5.2, 10.7, bz + oz); legL.rotation.z = -0.24;
        const legR = legL.clone(); legR.position.set(bx + 5.2, 10.7, bz + oz); legR.rotation.z = 0.24;
        const crossBar = new THREE.Mesh(a.unitBox, a.darkSteelMat);
        crossBar.scale.set(6.5, 0.45, 0.45); crossBar.position.set(bx, 10.5, bz + oz);
        group.add(legL, legR, crossBar);
    });

    const wheelY = 20.5;
    const radius = 14.0;
    const axle = new THREE.Mesh(a.cylGeo, a.goldMat);
    axle.scale.set(1.3, 14.5, 1.3); axle.rotation.x = Math.PI / 2; axle.position.set(bx, wheelY, bz);
    group.add(axle);

    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(bx, wheelY, bz);

    const rim1 = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.45, 7, 24), a.pinkLightMat);
    rim1.position.set(0, 0, -3.2);
    const rim2 = rim1.clone(); rim2.position.set(0, 0, 3.2);
    const innerRim1 = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.65, 0.25, 6, 20), a.goldMat);
    innerRim1.position.set(0, 0, -3.2);
    const innerRim2 = innerRim1.clone(); innerRim2.position.set(0, 0, 3.2);
    wheelPivot.add(rim1, rim2, innerRim1, innerRim2);

    const cabins = [];
    for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const cx = Math.cos(ang) * radius;
        const cy = Math.sin(ang) * radius;

        const spoke = new THREE.Mesh(a.unitBox, a.steelMat);
        spoke.scale.set(radius * 2, 0.2, 0.2); spoke.position.set(0, 0, -3.2); spoke.rotation.z = ang;
        const spoke2 = spoke.clone(); spoke2.position.set(0, 0, 3.2);

        const cabinPivot = new THREE.Group();
        cabinPivot.position.set(cx, cy, 0);

        const hanger = new THREE.Mesh(a.cylGeo, a.darkSteelMat);
        hanger.scale.set(0.14, 1.1, 0.14); hanger.position.set(0, -0.55, 0);

        const body = new THREE.Mesh(a.unitBox, a.cartMats[i % 4]);
        body.scale.set(2.5, 1.3, 4.2); body.position.set(0, -1.65, 0);

        const roof = new THREE.Mesh(a.unitBox, a.whiteMat);
        roof.scale.set(2.7, 0.22, 4.4); roof.position.set(0, -0.85, 0);

        cabinPivot.add(hanger, body, roof);
        wheelPivot.add(spoke, spoke2, cabinPivot);
        cabins.push(cabinPivot);
    }

    group.add(wheelPivot);
    animations.push({ type: 'ferris', wheelPivot, cabins });
}

// 2. רכבת הרים ריאליסטית עם מסילה מפותלת וקרונות דוהרים
function addRollerCoaster(group, colliders, animations, bx, bz, a) {
    const trackPoints = [];
    for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * Math.PI * 2;
        const x = bx + Math.cos(t) * 20;
        const z = bz + Math.sin(t) * 18;
        const y = 4.2 + Math.pow(Math.sin(t * 2) * 0.5 + 0.5, 1.6) * 20;
        trackPoints.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(trackPoints, true);
    const railGeo = new THREE.TubeGeometry(curve, 60, 0.45, 7, true);
    const rail = new THREE.Mesh(railGeo, a.redMat);
    group.add(rail);

    for (let i = 0; i < 24; i += 2) {
        const pt = trackPoints[i];
        const pillar = new THREE.Mesh(a.cylGeo, a.steelMat);
        pillar.scale.set(0.42, pt.y, 0.42); pillar.position.set(pt.x, pt.y * 0.5, pt.z);
        const footing = new THREE.Mesh(a.unitBox, a.darkSteelMat);
        footing.scale.set(1.3, 0.6, 1.3); footing.position.set(pt.x, 0.3, pt.z);
        group.add(pillar, footing);
    }

    const train = [];
    for (let idx = 0; idx < 4; idx++) {
        const cartGroup = new THREE.Group();
        const body = new THREE.Mesh(a.unitBox, a.cartMats[idx % 4]);
        body.scale.set(2.2, 1.1, 2.8); body.position.y = 0.65;
        const nose = new THREE.Mesh(a.unitBox, a.whiteMat);
        nose.scale.set(2.0, 0.6, 0.7); nose.position.set(0, 0.55, 1.6);
        const lapBar = new THREE.Mesh(a.unitBox, a.darkSteelMat);
        lapBar.scale.set(2.1, 0.16, 0.16); lapBar.position.set(0, 1.25, 0.3);
        cartGroup.add(body, nose, lapBar);
        group.add(cartGroup);
        train.push({ mesh: cartGroup, offset: idx * 0.032 });
    }

    animations.push({ type: 'coaster', curve, train, progress: 0.15 });
}
