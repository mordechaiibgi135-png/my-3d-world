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

function createRealisticPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#d6cfc2';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    for (let y = 0; y < size; y += tile) {
        const offset = ((y / tile) % 2) * (tile * 0.5);
        for (let x = -tile; x < size + tile; x += tile) {
            const shade = ((x + y) / tile) % 3;
            ctx.fillStyle = shade === 0 ? '#cfc6b6' : (shade === 1 ? '#ded7ca' : '#c7beae');
            ctx.fillRect(x + offset + 1, y + 1, tile - 2, tile - 2);
            ctx.strokeStyle = 'rgba(92, 83, 70, 0.25)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + offset + 0.5, y + 0.5, tile - 1, tile - 1);
        }
    }

    for (let i = 0; i < 1000; i++) {
        const px = (i * 137) % size;
        const py = (i * 251) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(60,50,40,0.1)';
        ctx.fillRect(px, py, 1.5, 1.5);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}

function createCarnivalFabricTex(c1, c2) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 128; x += 16) {
        ctx.fillStyle = (x / 16) % 2 === 0 ? c1 : c2;
        ctx.fillRect(x, 0, 16, 128);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(x + 13, 0, 3, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createShipWoodTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(0, 0, 256, 128);

    for (let y = 0; y < 128; y += 16) {
        ctx.fillStyle = (y / 16) % 2 === 0 ? '#693b1c' : '#4f2b12';
        ctx.fillRect(0, y, 256, 15);
        ctx.fillStyle = '#2d1606';
        ctx.fillRect(0, y + 15, 256, 1.5);
    }
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(0, 18, 256, 6);
    ctx.fillRect(0, 102, 256, 5);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createCabinTex(baseHex, stripeHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    // פס עיטור זהב
    ctx.fillStyle = stripeHex;
    ctx.fillRect(0, 82, 128, 12);

    // חלונות תצפית כהים עם השתקפות אלכסונית
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(14, 16, 42, 52);
    ctx.fillRect(72, 16, 42, 52);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(18, 20, 12, 44);
    ctx.fillRect(76, 20, 12, 44);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createBoothFrontTex(accentHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 74, 256, 54);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 68, 256, 7);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(26, 18, 204, 50);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(32, 36, 192, 2);
    const items = ['#ef4444', '#38bdf8', '#facc15', '#a855f7', '#22c55e'];
    for (let ix = 42; ix < 210; ix += 24) {
        ctx.fillStyle = items[(ix / 24 | 0) % items.length];
        ctx.fillRect(ix, 24, 12, 11);
        ctx.beginPath();
        ctx.arc(ix + 6, 48, 5, 0, Math.PI * 2);
        ctx.fill();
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

    // גאומטריית חבל קטיפה קשתי מוכנה מראש (בין 0 ל-4.5 מטר)
    const ropeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.05, 0),
        new THREE.Vector3(1.12, 0.82, 0),
        new THREE.Vector3(2.25, 0.72, 0),
        new THREE.Vector3(3.38, 0.82, 0),
        new THREE.Vector3(4.5, 1.05, 0)
    ]);
    const ropeGeo = markShared(new THREE.TubeGeometry(ropeCurve, 12, 0.085, 6, false));

    const plazaMat = markShared(new THREE.MeshLambertMaterial({ map: createRealisticPlazaTex() }));
    const circusTentMat = markShared(new THREE.MeshLambertMaterial({ map: createCarnivalFabricTex('#b91c1c', '#f5eedc') }));
    const boothAwningMat = markShared(new THREE.MeshLambertMaterial({ map: createCarnivalFabricTex('#1d4ed8', '#f8fafc') }));
    const shipWoodMat = markShared(new THREE.MeshLambertMaterial({ map: createShipWoodTex() }));
    const boothMat1 = markShared(new THREE.MeshLambertMaterial({ map: createBoothFrontTex('#b91c1c') }));
    const boothMat2 = markShared(new THREE.MeshLambertMaterial({ map: createBoothFrontTex('#1d4ed8') }));

    const cabinMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createCabinTex('#991b1b', '#d4af37') })),
        markShared(new THREE.MeshLambertMaterial({ map: createCabinTex('#1e3a8a', '#f8fafc') })),
        markShared(new THREE.MeshLambertMaterial({ map: createCabinTex('#0f766e', '#fde047') })),
        markShared(new THREE.MeshLambertMaterial({ map: createCabinTex('#6b21a8', '#f8fafc') }))
    ];

    const steelMat = markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
    const darkSteelMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const brassMat = markShared(new THREE.MeshLambertMaterial({ color: 0xd4af37 }));
    const burgundyMat = markShared(new THREE.MeshLambertMaterial({ color: 0x991b1b }));
    const velvetRedMat = markShared(new THREE.MeshLambertMaterial({ color: 0x881337 }));
    const navyMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e3a8a }));
    const creamMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf5f0e6 }));
    const woodDeckMat = markShared(new THREE.MeshLambertMaterial({ color: 0x9c6f44 }));
    const seatLeatherMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const foliageMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2d6a4f, flatShading: true }));
    const warmLampMat = markShared(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));

    const cartMats = [burgundyMat, navyMat, brassMat, creamMat];

    cachedAmuseAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, coneGeo, ropeGeo,
        plazaMat, circusTentMat, boothAwningMat, shipWoodMat, boothMat1, boothMat2, cabinMats,
        steelMat, darkSteelMat, brassMat, burgundyMat, velvetRedMat, navyMat, creamMat,
        woodDeckMat, seatLeatherMat, foliageMat, warmLampMat, cartMats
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

// גדר חבלי VIP / קרקס וקולנוע בגבולות הפארק (עמודי פליז עגולים + חבלי קטיפה קשתיים)
function addVelvetRopeBorder(group, colliders, x, z, isEW, hasGate, a) {
    const span = 4.5;
    const segments = hasGate
        ? [{ start: -29.25, count: 5 }, { start: 6.75, count: 5 }]
        : [{ start: -29.25, count: 13 }];

    segments.forEach(seg => {
        for (let i = 0; i <= seg.count; i++) {
            const d = seg.start + i * span;
            const px = isEW ? x + d : x;
            const pz = isEW ? z : z + d;

            // בסיס עגול כבד + עמוד פליז + כדור זהב בראש העמוד
            const base = new THREE.Mesh(a.cylGeo, a.brassMat);
            base.scale.set(0.28, 0.08, 0.28); base.position.set(px, 0.04, pz);
            const post = new THREE.Mesh(a.cylGeo, a.brassMat);
            post.scale.set(0.065, 1.12, 0.065); post.position.set(px, 0.58, pz);
            const ball = new THREE.Mesh(a.sphereGeo, a.brassMat);
            ball.scale.set(0.13, 0.13, 0.13); ball.position.set(px, 1.2, pz);
            group.add(base, post, ball);

            if (i < seg.count) {
                const rope = new THREE.Mesh(a.ropeGeo, a.velvetRedMat);
                rope.position.set(px, 0, pz);
                if (!isEW) rope.rotation.y = -Math.PI / 2;
                group.add(rope);
            }
        }
        const totalLen = seg.count * span;
        const midOff = seg.start + totalLen * 0.5;
        colliders.push(new THREE.Box3(
            new THREE.Vector3((isEW ? x + midOff - totalLen * 0.5 : x - 0.35), 0, (isEW ? z - 0.35 : z + midOff - totalLen * 0.5)),
            new THREE.Vector3((isEW ? x + midOff + totalLen * 0.5 : x + 0.35), 1.3, (isEW ? z + 0.35 : z + midOff + totalLen * 0.5))
        ));
    });

    if (hasGate) {
        [-6.75, 6.75].forEach(go => {
            const gx = isEW ? x + go : x;
            const gz = isEW ? z : z + go;
            const col = new THREE.Mesh(a.cylGeo, a.burgundyMat);
            col.scale.set(0.45, 4.6, 0.45); col.position.set(gx, 2.3, gz);
            const cap = new THREE.Mesh(a.sphereGeo, a.brassMat);
            cap.scale.set(0.55, 0.55, 0.55); cap.position.set(gx, 4.8, gz);
            group.add(col, cap);
        });
        addParkBox(group, colliders, a.unitBox, x, 4.5, z, isEW ? 14.2 : 0.7, 0.75, isEW ? 0.7 : 14.2, a.circusTentMat, false);
    }
}

function addParkDecorations(group, bx, bz, seed, a) {
    [[-24, -24], [24, -24], [-24, 24], [24, 24]].forEach(([ox, oz], i) => {
        const px = bx + ox;
        const pz = bz + oz;
        const pole = new THREE.Mesh(a.cylGeo, a.darkSteelMat);
        pole.scale.set(0.14, 4.2, 0.14); pole.position.set(px, 2.1, pz);
        const bulb = new THREE.Mesh(a.sphereGeo, a.warmLampMat);
        bulb.scale.set(0.35, 0.35, 0.35); bulb.position.set(px, 4.35, pz);
        group.add(pole, bulb);

        if ((i + Math.floor(seed * 10)) % 2 === 0) {
            const tx = bx + (ox > 0 ? ox - 3.5 : ox + 3.5);
            const planter = new THREE.Mesh(a.cylGeo, a.woodDeckMat);
            planter.scale.set(1.3, 0.6, 1.3); planter.position.set(tx, 0.3, pz);
            const crown = new THREE.Mesh(a.sphereGeo, a.foliageMat);
            crown.scale.set(1.7, 1.6, 1.7); crown.position.set(tx, 2.1, pz);
            group.add(planter, crown);
        }
    });
}

// 1. גלגל ענק ריאליסטי עם קרונות נוסעים מוטקסטרים, חלונות וגגון מעוגל
function addGiantFerrisWheel(group, colliders, animations, bx, bz, a) {
    addParkBox(group, colliders, a.unitBox, bx, 0.5, bz, 24, 1.0, 16, a.darkSteelMat);
    addParkBox(group, colliders, a.unitBox, bx, 1.15, bz, 18, 0.3, 13, a.woodDeckMat, false);

    [-6.0, 6.0].forEach(oz => {
        const legL = new THREE.Mesh(a.unitBox, a.steelMat);
        legL.scale.set(0.95, 21.0, 0.95); legL.position.set(bx - 5.0, 10.5, bz + oz); legL.rotation.z = -0.24;
        const legR = legL.clone(); legR.position.set(bx + 5.0, 10.5, bz + oz); legR.rotation.z = 0.24;
        group.add(legL, legR);
    });

    const wheelY = 20.5;
    const radius = 14.0;
    const axle = new THREE.Mesh(a.cylGeo, a.brassMat);
    axle.scale.set(1.2, 14.2, 1.2); axle.rotation.x = Math.PI / 2; axle.position.set(bx, wheelY, bz);
    group.add(axle);

    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(bx, wheelY, bz);

    const rim1 = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.42, 7, 24), a.burgundyMat);
    rim1.position.set(0, 0, -3.2);
    const rim2 = rim1.clone(); rim2.position.set(0, 0, 3.2);
    wheelPivot.add(rim1, rim2);

    const cabins = [];
    for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const spoke = new THREE.Mesh(a.unitBox, a.steelMat);
        spoke.scale.set(radius * 2, 0.18, 0.18); spoke.position.set(0, 0, -3.2); spoke.rotation.z = ang;
        const spoke2 = spoke.clone(); spoke2.position.set(0, 0, 3.2);

        const cabinPivot = new THREE.Group();
        cabinPivot.position.set(Math.cos(ang) * radius, Math.sin(ang) * radius, 0);

        const hanger = new THREE.Mesh(a.cylGeo, a.brassMat);
        hanger.scale.set(0.12, 0.9, 0.12); hanger.position.set(0, -0.45, 0);

        const body = new THREE.Mesh(a.unitBox, a.cabinMats[i % 4]);
        body.scale.set(2.5, 1.5, 4.1); body.position.set(0, -1.65, 0);

        const roof = new THREE.Mesh(a.cylGeo, a.creamMat);
        roof.scale.set(1.45, 4.3, 0.45); roof.rotation.x = Math.PI / 2; roof.position.set(0, -0.82, 0);

        cabinPivot.add(hanger, body, roof);
        wheelPivot.add(spoke, spoke2, cabinPivot);
        cabins.push(cabinPivot);
    }

    group.add(wheelPivot);
    animations.push({ type: 'ferris', wheelPivot, cabins });
}

// 2. רכבת הרים עם קרונות מרוץ מעוצבים (חרטום אווירודינמי, מושבים וקשתות בטיחות)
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
    const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.45, 7, true), a.burgundyMat);
    group.add(rail);

    for (let i = 0; i < 24; i += 2) {
        const pt = trackPoints[i];
        const pillar = new THREE.Mesh(a.cylGeo, a.steelMat);
        pillar.scale.set(0.4, pt.y, 0.4); pillar.position.set(pt.x, pt.y * 0.5, pt.z);
        group.add(pillar);
    }

    const train = [];
    for (let idx = 0; idx < 4; idx++) {
        const cartGroup = new THREE.Group();
        const chassis = new THREE.Mesh(a.unitBox, a.cabinMats[idx % 4]);
        chassis.scale.set(2.1, 0.85, 2.9); chassis.position.y = 0.55;

        const nose = new THREE.Mesh(a.coneGeo, a.brassMat);
        nose.scale.set(1.15, 1.2, 0.8); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.55, 1.9);

        const seatBack = new THREE.Mesh(a.unitBox, a.seatLeatherMat);
        seatBack.scale.set(1.7, 0.85, 0.25); seatBack.position.set(0, 1.15, -0.75); seatBack.rotation.x = -0.2;

        const lapBar = new THREE.Mesh(a.unitBox, a.steelMat);
        lapBar.scale.set(1.85, 0.14, 0.14); lapBar.position.set(0, 1.1, 0.35);

        cartGroup.add(chassis, nose, seatBack, lapBar);
        group.add(cartGroup);
        train.push({ mesh: cartGroup, offset: idx * 0.035 });
    }

    animations.push({ type: 'coaster', curve, train, progress: 0.15 });
}

// 3. מגדל נפילה חופשית — 8 מושבי בטיחות מפורטים סביב הטבעת
function addDropTower(group, colliders, animations, bx, bz, a) {
    addParkBox(group, colliders, a.unitBox, bx, 0.9, bz, 15, 1.8, 15, a.darkSteelMat);
    addParkBox(group, colliders, a.unitBox, bx, 19.5, bz, 3.2, 37, 3.2, a.steelMat);

    const crown = new THREE.Mesh(a.coneGeo, a.brassMat);
    crown.scale.set(4.8, 4.0, 4.8); crown.position.set(bx, 39.8, bz);
    group.add(crown);

    const carriage = new THREE.Group();
    carriage.position.set(bx, 18.0, bz);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.75, 8, 18), a.burgundyMat);
    ring.rotation.x = Math.PI / 2;
    carriage.add(ring);

    for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const seatGroup = new THREE.Group();
        seatGroup.position.set(Math.cos(ang) * 4.5, 0, Math.sin(ang) * 4.5);
        seatGroup.rotation.y = -ang + Math.PI / 2;

        const baseSeat = new THREE.Mesh(a.unitBox, a.seatLeatherMat);
        baseSeat.scale.set(1.1, 0.25, 0.95); baseSeat.position.set(0, -0.35, 0.2);
        const backRest = new THREE.Mesh(a.unitBox, a.brassMat);
        backRest.scale.set(1.15, 1.5, 0.28); backRest.position.set(0, 0.35, -0.2);
        const harness = new THREE.Mesh(a.unitBox, a.steelMat);
        harness.scale.set(0.95, 0.16, 0.75); harness.position.set(0, 0.45, 0.25);

        seatGroup.add(baseSeat, backRest, harness);
        carriage.add(seatGroup);
    }

    group.add(carriage);
    animations.push({ type: 'droptower', carriage, phase: Math.abs(bx + bz) * 0.05 });
}

// 4. קרוסלת קרקס עם סוסים מעוצבים (גוף, צוואר, ראש, אוכף וזנב)
function addGrandCarousel(group, animations, bx, bz, a) {
    const base = new THREE.Mesh(a.cylGeo, a.woodDeckMat);
    base.scale.set(13.0, 1.0, 13.0); base.position.set(bx, 0.5, bz);
    const centerCol = new THREE.Mesh(a.cylGeo, a.burgundyMat);
    centerCol.scale.set(2.5, 9.5, 2.5); centerCol.position.set(bx, 5.2, bz);
    group.add(base, centerCol);

    const spinner = new THREE.Group();
    spinner.position.set(bx, 0, bz);

    const canopy = new THREE.Mesh(new THREE.ConeGeometry(13.8, 5.8, 16), a.circusTentMat);
    canopy.position.set(0, 12.6, 0);
    spinner.add(canopy);

    const horses = [];
    for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const px = Math.cos(ang) * 9.0;
        const pz = Math.sin(ang) * 9.0;

        const pole = new THREE.Mesh(a.cylGeo, a.brassMat);
        pole.scale.set(0.18, 9.2, 0.18); pole.position.set(px, 5.2, pz);

        const horseGroup = new THREE.Group();
        horseGroup.position.set(px, 4.2, pz);
        horseGroup.rotation.y = -ang;

        const bodyMat = a.cartMats[i % 4];
        const torso = new THREE.Mesh(a.cylGeo, bodyMat);
        torso.scale.set(0.55, 2.1, 0.65); torso.rotation.x = Math.PI / 2;

        const neck = new THREE.Mesh(a.cylGeo, bodyMat);
        neck.scale.set(0.32, 1.2, 0.38); neck.position.set(0, 0.75, 0.85); neck.rotation.x = 0.45;

        const head = new THREE.Mesh(a.coneGeo, a.creamMat);
        head.scale.set(0.32, 0.85, 0.36); head.position.set(0, 1.15, 1.25); head.rotation.x = Math.PI / 1.7;

        const saddle = new THREE.Mesh(a.unitBox, a.brassMat);
        saddle.scale.set(1.15, 0.25, 0.85); saddle.position.set(0, 0.52, -0.05);

        const tail = new THREE.Mesh(a.coneGeo, a.creamMat);
        tail.scale.set(0.22, 1.1, 0.22); tail.position.set(0, -0.1, -1.25); tail.rotation.x = -0.4;

        horseGroup.add(torso, neck, head, saddle, tail);
        spinner.add(pole, horseGroup);
        horses.push({ mesh: horseGroup, offset: i * 0.8 });
    }

    group.add(spinner);
    animations.push({ type: 'carousel', spinner, horses });
}

// 5. ספינת פיראטים מבוססת טקסטורת עץ מפורטת + דוכני יריד מוטקסטרים
function addPirateShipAndBooths(group, colliders, animations, bx, bz, a) {
    [-6.2, 6.2].forEach(oz => {
        const legL = new THREE.Mesh(a.unitBox, a.steelMat);
        legL.scale.set(0.85, 18.0, 0.85); legL.position.set(bx - 4.6, 9.0, bz - 6 + oz); legL.rotation.z = -0.24;
        const legR = legL.clone(); legR.position.set(bx + 4.6, 9.0, bz - 6 + oz); legR.rotation.z = 0.24;
        group.add(legL, legR);
    });

    const beam = new THREE.Mesh(a.cylGeo, a.brassMat);
    beam.scale.set(0.7, 14.5, 0.7); beam.rotation.x = Math.PI / 2; beam.position.set(bx, 17.2, bz - 6);
    group.add(beam);

    const swingPivot = new THREE.Group();
    swingPivot.position.set(bx, 17.2, bz - 6);

    [[-2.0], [2.0]].forEach(([az]) => {
        const arm = new THREE.Mesh(a.unitBox, a.darkSteelMat);
        arm.scale.set(0.45, 11.4, 0.35);
        arm.position.set(0, -5.7, az);
        swingPivot.add(arm);
    });

    const shipY = -11.2;
    const hull = new THREE.Mesh(a.unitBox, a.shipWoodMat);
    hull.scale.set(16.5, 2.6, 4.6);
    hull.position.set(0, shipY, 0);

    const bow = new THREE.Mesh(a.coneGeo, a.shipWoodMat);
    bow.scale.set(2.4, 4.2, 2.3); bow.rotation.z = -Math.PI / 2; bow.position.set(10.3, shipY + 0.3, 0);
    const stern = bow.clone();
    stern.rotation.z = Math.PI / 2; stern.position.set(-10.3, shipY + 0.3, 0);

    const mast = new THREE.Mesh(a.cylGeo, a.woodDeckMat);
    mast.scale.set(0.24, 7.2, 0.24); mast.position.set(0, shipY + 4.2, 0);
    const sail = new THREE.Mesh(a.unitBox, a.circusTentMat);
    sail.scale.set(0.14, 4.0, 4.6); sail.position.set(0.12, shipY + 4.6, 0);

    swingPivot.add(hull, bow, stern, mast, sail);
    group.add(swingPivot);
    animations.push({ type: 'pirate', swingPivot, phase: bx * 0.04 });

    [-14, 0, 14].forEach((ox, i) => {
        addParkBox(group, colliders, a.unitBox, bx + ox, 1.8, bz + 15, 7.6, 3.6, 5.2, i === 1 ? a.boothMat1 : a.boothMat2);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.1, 4), i === 1 ? a.circusTentMat : a.boothAwningMat);
        roof.position.set(bx + ox, 4.65, bz + 15); roof.rotation.y = Math.PI / 4;
        group.add(roof);
    });
}

export function buildAmusementSlot(group, wx, wz, bx, bz, cx, cz, gx, gz, idx, colliders = [], animations = []) {
    const a = getAmuseAssets();
    const slotType = Math.abs(gx + gz * 2 + 20) % 5;
    const seed = Math.abs(Math.sin(gx * 29.3 + gz * 61.7));

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(66, 66, 1); plaza.rotation.x = -Math.PI / 2; plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    const nN = MapData.getRegionAt(gx, gz + 1);
    const nS = MapData.getRegionAt(gx, gz - 1);
    const nE = MapData.getRegionAt(gx + 1, gz);
    const nW = MapData.getRegionAt(gx - 1, gz);

    if (nN !== 'dunes') addVelvetRopeBorder(group, colliders, bx, bz + 31.5, true, nN === 'city' || nN === 'forest', a);
    if (nS !== 'dunes') addVelvetRopeBorder(group, colliders, bx, bz - 31.5, true, nS === 'city' || nS === 'forest', a);
    if (nE !== 'dunes') addVelvetRopeBorder(group, colliders, bx + 31.5, bz, false, nE === 'city' || nE === 'forest', a);
    if (nW !== 'dunes') addVelvetRopeBorder(group, colliders, bx - 31.5, bz, false, nW === 'city' || nW === 'forest', a);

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

