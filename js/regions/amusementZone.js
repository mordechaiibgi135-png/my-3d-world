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
// 3. מגדל נפילה חופשית — תיקון הטבעת כך שתישאר גלויה ותנוע חלק למעלה ולמטה
function addDropTower(group, colliders, animations, bx, bz, a) {
    addParkBox(group, colliders, a.unitBox, bx, 0.9, bz, 16, 1.8, 16, a.purpleMat);
    addParkBox(group, colliders, a.unitBox, bx, 19.5, bz, 3.4, 37, 3.4, a.steelMat);

    [[-1.8, 0], [1.8, 0], [0, -1.8], [0, 1.8]].forEach(([ox, oz]) => {
        addParkBox(group, colliders, a.unitBox, bx + ox, 19.5, bz + oz, 0.32, 35, 0.32, a.cyanMat, false);
    });

    const carriage = new THREE.Group();
    carriage.position.set(bx, 18.0, bz);

    // טבעת רחבה וברורה שמקיפה את העמוד (רדיוס 4.4, עובי 1.0)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.4, 1.0, 8, 18), a.redMat);
    ring.rotation.x = Math.PI / 2;
    carriage.add(ring);

    for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const seat = new THREE.Mesh(a.unitBox, a.goldMat);
        seat.scale.set(1.3, 1.5, 1.0);
        seat.position.set(Math.cos(ang) * 4.8, 0.2, Math.sin(ang) * 4.8);
        seat.rotation.y = -ang + Math.PI / 2;
        carriage.add(seat);
    }

    const crown = new THREE.Mesh(new THREE.ConeGeometry(5.2, 4.2, 8), a.goldMat);
    crown.position.set(bx, 39.5, bz);
    group.add(carriage, crown);

    animations.push({ type: 'droptower', carriage, phase: Math.abs(bx + bz) * 0.05 });
}

// 4. קרוסלת קרקס ענקית מסתובבת עם סוסים עולים ויורדים
function addGrandCarousel(group, animations, bx, bz, a) {
    const base = new THREE.Mesh(a.cylGeo, a.goldMat);
    base.scale.set(12.5, 1.1, 12.5); base.position.set(bx, 0.55, bz);
    const step = new THREE.Mesh(a.cylGeo, a.redMat);
    step.scale.set(13.8, 0.45, 13.8); step.position.set(bx, 0.22, bz);
    const centerCol = new THREE.Mesh(a.cylGeo, a.redMat);
    centerCol.scale.set(2.6, 9.5, 2.6); centerCol.position.set(bx, 5.2, bz);
    const topBulb = new THREE.Mesh(a.sphereGeo, a.cyanMat);
    topBulb.scale.set(1.3, 1.3, 1.3); topBulb.position.set(bx, 16.4, bz);
    group.add(step, base, centerCol, topBulb);

    const spinner = new THREE.Group();
    spinner.position.set(bx, 0, bz);

    const canopy = new THREE.Mesh(new THREE.ConeGeometry(14.0, 6.2, 16), a.circusTentMat);
    canopy.position.set(0, 12.8, 0);
    spinner.add(canopy);

    const horses = [];
    for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const px = Math.cos(ang) * 9.0;
        const pz = Math.sin(ang) * 9.0;

        const pole = new THREE.Mesh(a.cylGeo, a.goldMat);
        pole.scale.set(0.18, 9.2, 0.18); pole.position.set(px, 5.2, pz);

        const horseGroup = new THREE.Group();
        horseGroup.position.set(px, 4.2, pz);
        horseGroup.rotation.y = -ang;

        const body = new THREE.Mesh(a.unitBox, a.cartMats[i % 4]);
        body.scale.set(0.95, 1.1, 2.2);
        const neck = new THREE.Mesh(a.unitBox, a.whiteMat);
        neck.scale.set(0.55, 1.1, 0.65); neck.position.set(0, 0.85, 0.85); neck.rotation.x = -0.35;
        const saddle = new THREE.Mesh(a.unitBox, a.goldMat);
        saddle.scale.set(1.05, 0.25, 0.9); saddle.position.set(0, 0.6, -0.1);

        horseGroup.add(body, neck, saddle);
        spinner.add(pole, horseGroup);
        horses.push({ mesh: horseGroup, offset: i * 0.8 });
    }

    group.add(spinner);
    animations.push({ type: 'carousel', spinner, horses });
}

// 5. ספינת פיראטים ריאליסטית (גוף עץ מדורג, חרטום, ירכתיים, מעקות ותורן מחובר לסיפון) + דוכני יריד
function addPirateShipAndBooths(group, colliders, animations, bx, bz, a) {
    [-6.5, 6.5].forEach(oz => {
        const legL = new THREE.Mesh(a.unitBox, a.steelMat);
        legL.scale.set(0.85, 18.5, 0.85); legL.position.set(bx - 4.8, 9.0, bz - 6 + oz); legL.rotation.z = -0.25;
        const legR = legL.clone(); legR.position.set(bx + 4.8, 9.0, bz - 6 + oz); legR.rotation.z = 0.25;
        group.add(legL, legR);
    });

    const beam = new THREE.Mesh(a.cylGeo, a.goldMat);
    beam.scale.set(0.75, 15, 0.75); beam.rotation.x = Math.PI / 2; beam.position.set(bx, 17.5, bz - 6);
    group.add(beam);

    const swingPivot = new THREE.Group();
    swingPivot.position.set(bx, 17.5, bz - 6);

    // 4 זרועות תלייה מפלדה שמתחברות ישירות לדפנות הספינה
    [[-1.6, -2.1], [1.6, -2.1], [-1.6, 2.1], [1.6, 2.1]].forEach(([ax, az]) => {
        const arm = new THREE.Mesh(a.unitBox, a.steelMat);
        arm.scale.set(0.32, 12.2, 0.32);
        arm.position.set(ax * 0.5, -5.8, az);
        arm.rotation.z = ax > 0 ? 0.14 : -0.14;
        swingPivot.add(arm);
    });
    // גוף ספינת פיראטים בנוי משכבות: שדרית תחתונה, גוף רחב, סיפון עץ, מעקות וחרטום/ירכתיים מוגבהים
    const shipY = -11.5;
    const keel = new THREE.Mesh(a.unitBox, a.darkWoodMat);
    keel.scale.set(11.5, 1.0, 3.0); keel.position.set(0, shipY - 1.1, 0);

    const lowerHull = new THREE.Mesh(a.unitBox, a.woodShipMat);
    lowerHull.scale.set(14.5, 1.3, 4.2); lowerHull.position.set(0, shipY - 0.1, 0);

    const upperHull = new THREE.Mesh(a.unitBox, a.woodShipMat);
    upperHull.scale.set(17.5, 1.2, 4.8); upperHull.position.set(0, shipY + 1.0, 0);

    const deck = new THREE.Mesh(a.unitBox, a.woodDeckMat);
    deck.scale.set(17.2, 0.22, 4.5); deck.position.set(0, shipY + 1.65, 0);

    // מעקות זהב ואדום לאורך שני צידי הסיפון
    [-2.25, 2.25].forEach(rz => {
        const rail = new THREE.Mesh(a.unitBox, a.goldMat);
        rail.scale.set(17.2, 0.55, 0.2); rail.position.set(0, shipY + 2.0, rz);
        swingPivot.add(rail);
    });

    // חרטום (Bow) וירכתיים (Stern) מוגבהים כמו בספינת פיראטים אמיתית
    const bowDeck = new THREE.Mesh(a.unitBox, a.redMat);
    bowDeck.scale.set(3.8, 1.4, 4.6); bowDeck.position.set(7.6, shipY + 2.1, 0);
    const bowTip = new THREE.Mesh(a.coneGeo, a.goldMat);
    bowTip.scale.set(1.8, 3.6, 1.8); bowTip.rotation.z = -Math.PI / 2.4; bowTip.position.set(10.5, shipY + 2.6, 0);

    const sternDeck = new THREE.Mesh(a.unitBox, a.redMat);
    sternDeck.scale.set(3.8, 1.6, 4.6); sternDeck.position.set(-7.6, shipY + 2.2, 0);
    const sternTip = new THREE.Mesh(a.coneGeo, a.goldMat);
    sternTip.scale.set(1.8, 3.4, 1.8); sternTip.rotation.z = Math.PI / 2.4; sternTip.position.set(-10.4, shipY + 2.7, 0);

    // תורן מרכזי תקוע עמוק בתוך סיפון הספינה (לא עומד באוויר!) + מפרש ודגל
    const mast = new THREE.Mesh(a.cylGeo, a.darkWoodMat);
    mast.scale.set(0.26, 7.6, 0.26); mast.position.set(0, shipY + 5.2, 0);
    const yardArm = new THREE.Mesh(a.unitBox, a.darkWoodMat);
    yardArm.scale.set(0.2, 0.2, 5.2); yardArm.position.set(0, shipY + 6.8, 0);
    const sail = new THREE.Mesh(a.unitBox, a.circusTentMat);
    sail.scale.set(0.16, 4.2, 4.8); sail.position.set(0.15, shipY + 4.8, 0);
    const flag = new THREE.Mesh(a.unitBox, a.redMat);
    flag.scale.set(1.4, 0.7, 0.12); flag.position.set(-0.7, shipY + 8.6, 0);

    swingPivot.add(keel, lowerHull, upperHull, deck, bowDeck, bowTip, sternDeck, sternTip, mast, yardArm, sail, flag);
    group.add(swingPivot);
    animations.push({ type: 'pirate', swingPivot, phase: bx * 0.04 });

    // שדרת דוכני אוכל ומשחקים מפוספסים בחזית
    [-14, 0, 14].forEach((ox, i) => {
        addParkBox(group, colliders, a.unitBox, bx + ox, 1.8, bz + 15, 7.2, 3.6, 5.2, a.whiteMat);
        addParkBox(group, colliders, a.unitBox, bx + ox, 1.15, bz + 12.2, 7.4, 0.25, 1.1, a.woodDeckMat, false);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.2, 4), i === 1 ? a.circusTentMat : a.boothAwningMat);
        roof.position.set(bx + ox, 4.7, bz + 15); roof.rotation.y = Math.PI / 4;
        const signBulb = new THREE.Mesh(a.sphereGeo, a.warmBulbMat);
        signBulb.scale.set(0.45, 0.45, 0.45); signBulb.position.set(bx + ox, 6.0, bz + 15);
        group.add(roof, signBulb);
    });
}

export function buildAmusementSlot(group, wx, wz, bx, bz, cx, cz, gx, gz, idx, colliders = [], animations = []) {
    const a = getAmuseAssets();
    const slotType = Math.abs(gx + gz * 2 + 20) % 5;
    const seed = Math.abs(Math.sin(gx * 29.3 + gz * 61.7));

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(66, 66, 1); plaza.rotation.x = -Math.PI / 2; plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    // גדר/חומת קרנבל אוטומטית בגבולות פארק השעשועים (עם שער חגיגי בצד הפונה לעיר/כביש)
    const nN = MapData.getRegionAt(gx, gz + 1);
    const nS = MapData.getRegionAt(gx, gz - 1);
    const nE = MapData.getRegionAt(gx + 1, gz);
    const nW = MapData.getRegionAt(gx - 1, gz);

    if (nN !== 'dunes') addParkBorderFence(group, colliders, bx, bz + 31.5, true, nN === 'city' || nN === 'forest', a);
    if (nS !== 'dunes') addParkBorderFence(group, colliders, bx, bz - 31.5, true, nS === 'city' || nS === 'forest', a);
    if (nE !== 'dunes') addParkBorderFence(group, colliders, bx + 31.5, bz, false, nE === 'city' || nE === 'forest', a);
    if (nW !== 'dunes') addParkBorderFence(group, colliders, bx - 31.5, bz, false, nW === 'city' || nW === 'forest', a);

    // אלמנטים מפוזרים ברחבי הפארק (תאורה, ספסלים ואדניות עצים)
    addParkDecorations(group, bx, bz, seed, a);

    if (slotType === 0) {
        addGiantFerrisWheel(group, colliders, animations, bx, bz, a);
    } else if (slotType === 1) {
        addRollerCoaster(group, colliders, animations, bx, bz, a);
    } else if (slotType === 2) {
        addDropTower(group, colliders, animations, bx, bz, a);
    } else if (slotType === 3) {
        addGrandCarousel(group, animations, bx, bz, a);
    } else {
        addPirateShipAndBooths(group, colliders, animations, bx, bz, a);
    }
}

export function updateAmusementAnimations(animations, timeSec) {
    for (let i = 0; i < animations.length; i++) {
        const anim = animations[i];
        if (anim.type === 'ferris') {
            anim.wheelPivot.rotation.z = timeSec * 0.28;
            const invRot = -anim.wheelPivot.rotation.z;
            for (let c = 0; c < anim.cabins.length; c++) {
                anim.cabins[c].rotation.z = invRot;
            }
        } else if (anim.type === 'coaster') {
            anim.progress = (anim.progress + 0.0028) % 1;
            for (let c = 0; c < anim.train.length; c++) {
                const u = (anim.progress - anim.train[c].offset + 1) % 1;
                anim.curve.getPointAt(u, _tempPos);
                anim.curve.getTangentAt(u, _tempTangent);
                anim.train[c].mesh.position.set(_tempPos.x, _tempPos.y + 0.65, _tempPos.z);
                _lookTarget.copy(anim.train[c].mesh.position).add(_tempTangent);
                anim.train[c].mesh.lookAt(_lookTarget);
            }
        } else if (anim.type === 'droptower') {
            const cycle = (timeSec * 0.35 + anim.phase) % 4.0;
            let height = 5.0;
            if (cycle < 2.2) {
                height = 5.0 + (cycle / 2.2) * 28.0;
            } else if (cycle < 2.8) {
                height = 33.0;
            } else if (cycle < 3.3) {
                const dropT = (cycle - 2.8) / 0.5;
                height = 33.0 - (dropT * dropT) * 28.0;
            }
            anim.carriage.position.y = height;
            anim.carriage.updateMatrix();
        } else if (anim.type === 'carousel') {
            anim.spinner.rotation.y = timeSec * 0.55;
            for (let h = 0; h < anim.horses.length; h++) {
                anim.horses[h].mesh.position.y = 4.2 + Math.sin(timeSec * 2.6 + anim.horses[h].offset) * 0.65;
            }
        } else if (anim.type === 'pirate') {
            anim.swingPivot.rotation.z = Math.sin(timeSec * 1.4 + anim.phase) * 0.68;
        }
    }
}
