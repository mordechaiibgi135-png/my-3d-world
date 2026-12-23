import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedCivicAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// רחבת אבן חמה והרמונית לפלטת הצבעים של העולם
function createCivicPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#d8d0c3';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    ctx.strokeStyle = 'rgba(130, 120, 105, 0.25)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createHelipadTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(42, 34, 10, 60);
    ctx.fillRect(76, 34, 10, 60);
    ctx.fillRect(42, 59, 44, 10);

    return new THREE.CanvasTexture(c);
}

function createClockFaceTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#faf6ef';
    ctx.beginPath(); ctx.arc(64, 64, 60, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(61, 24, 6, 42);
    ctx.fillRect(61, 61, 32, 6);

    return new THREE.CanvasTexture(c);
}

function createTerracottaTileTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 8) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + 6, size, 2);
        ctx.fillStyle = lightHex;
        ctx.fillRect(0, y, size, 1.5);
        const off = ((y / 8) % 2) * 4;
        for (let x = -8; x < size + 8; x += 8) ctx.fillRect(x + off, y, 1.5, 8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.5);
    return tex;
}

function getCivicAssets() {
    if (cachedCivicAssets) return cachedCivicAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 14));
    const domeGeo = markShared(new THREE.SphereGeometry(1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5));

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createCivicPlazaTex(), roughness: 0.88 }));
    const grassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x487a38, roughness: 0.92 }));
    const asphaltMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 }));
    const courtMat = markShared(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.8 }));

    // פלטת אבן ירושלמית/שמנת חמה התואמת לשפת האפליקציה
    const stoneWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.78 }));
    const stoneCreamMat = markShared(new THREE.MeshStandardMaterial({ color: 0xefe5d4, roughness: 0.82 }));
    const stoneSandMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe4d7c3, roughness: 0.84 }));
    const trimMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfcfaf5, roughness: 0.72 }));
    const glassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.25, metalness: 0.3 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 }));
    const roofTerracottaMat = markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#b34b2e', '#752713', '#cf6648'), roughness: 0.78 }));

    // רכבי שירות והצלה
    const policeBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42, metalness: 0.25 }));
    const fireRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.48, metalness: 0.2 }));
    const emsYellowMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5 }));
    const sirenBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 }));
    const sirenRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 0.5 }));
    const darkMetalMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.35 }));
    const goldMat = markShared(new THREE.MeshStandardMaterial({ color: 0xc8963e, roughness: 0.45, metalness: 0.45 }));

    const helipadMat = markShared(new THREE.MeshStandardMaterial({ map: createHelipadTex(), roughness: 0.8 }));
    const clockMat = markShared(new THREE.MeshStandardMaterial({ map: createClockFaceTex(), roughness: 0.5 }));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const treeMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3d6e29, roughness: 0.78, flatShading: true }));

    cachedCivicAssets = {
        unitBox, unitPlane, cylGeo, domeGeo, plazaMat, grassMat, asphaltMat, courtMat,
        stoneWhiteMat, stoneCreamMat, stoneSandMat, trimMat, glassMat, roofSlateMat, roofTerracottaMat,
        policeBlueMat, fireRedMat, emsYellowMat, sirenBlueMat, sirenRedMat, darkMetalMat, goldMat,
        helipadMat, clockMat, trunkMat, treeMat
    };
    return cachedCivicAssets;
}
function addBox(group, colliders, x, y, z, w, h, d, mat, a, collide = true) {
    const m = new THREE.Mesh(a.unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
    return m;
}

function addHelicopter(group, x, y, z, rotY, mainMat, stripeMat, a) {
    const h = new THREE.Group();
    h.position.set(x, y, z);
    h.rotation.y = rotY;

    const body = new THREE.Mesh(a.unitBox, mainMat);
    body.scale.set(1.5, 1.25, 3.0);
    body.position.set(0, 0.95, 0);

    const nose = new THREE.Mesh(a.unitBox, a.glassMat);
    nose.scale.set(1.38, 1.0, 1.0);
    nose.position.set(0, 0.9, 1.65);

    const stripe = new THREE.Mesh(a.unitBox, stripeMat);
    stripe.scale.set(1.54, 0.25, 3.05);
    stripe.position.set(0, 0.85, 0);

    const tail = new THREE.Mesh(a.unitBox, mainMat);
    tail.scale.set(0.35, 0.4, 2.6);
    tail.position.set(0, 1.15, -2.6);

    const tailFin = new THREE.Mesh(a.unitBox, stripeMat);
    tailFin.scale.set(0.14, 1.1, 0.65);
    tailFin.position.set(0, 1.55, -3.7);

    [-0.65, 0.65].forEach(sx => {
        const skid = new THREE.Mesh(a.unitBox, a.darkMetalMat);
        skid.scale.set(0.1, 0.1, 3.2);
        skid.position.set(sx, 0.08, 0.1);
        h.add(skid);
    });

    const mast = new THREE.Mesh(a.cylGeo, a.darkMetalMat);
    mast.scale.set(0.12, 0.4, 0.12);
    mast.position.set(0, 1.75, 0);

    const blade1 = new THREE.Mesh(a.unitBox, a.darkMetalMat);
    blade1.scale.set(6.2, 0.05, 0.22);
    blade1.position.set(0, 1.95, 0);
    blade1.rotation.y = 0.4;

    const blade2 = new THREE.Mesh(a.unitBox, a.darkMetalMat);
    blade2.scale.set(0.22, 0.05, 6.2);
    blade2.position.set(0, 1.95, 0);
    blade2.rotation.y = 0.4;

    h.add(body, nose, stripe, tail, tailFin, mast, blade1, blade2);
    group.add(h);
}

function addServiceVehicle(group, colliders, x, z, rotY, type, a) {
    const v = new THREE.Group();
    v.position.set(x, 0.08, z);
    v.rotation.y = rotY;

    if (type === 'police') {
        const body = new THREE.Mesh(a.unitBox, a.trimMat);
        body.scale.set(1.85, 0.72, 4.1);
        body.position.set(0, 0.62, 0);

        const stripe = new THREE.Mesh(a.unitBox, a.policeBlueMat);
        stripe.scale.set(1.88, 0.24, 4.12);
        stripe.position.set(0, 0.62, 0);

        const cabin = new THREE.Mesh(a.unitBox, a.glassMat);
        cabin.scale.set(1.62, 0.58, 2.0);
        cabin.position.set(0, 1.22, -0.15);

        const sirenB = new THREE.Mesh(a.unitBox, a.sirenBlueMat);
        sirenB.scale.set(0.45, 0.14, 0.22);
        sirenB.position.set(-0.28, 1.58, -0.15);

        const sirenR = new THREE.Mesh(a.unitBox, a.sirenRedMat);
        sirenR.scale.set(0.45, 0.14, 0.22);
        sirenR.position.set(0.28, 1.58, -0.15);

        v.add(body, stripe, cabin, sirenB, sirenR);
    } else if (type === 'ambulance') {
        const cab = new THREE.Mesh(a.unitBox, a.trimMat);
        cab.scale.set(2.05, 1.45, 1.4);
        cab.position.set(0, 1.0, 1.55);

        const box = new THREE.Mesh(a.unitBox, a.trimMat);
        box.scale.set(2.15, 1.75, 3.2);
        box.position.set(0, 1.18, -0.75);

        const stripe = new THREE.Mesh(a.unitBox, a.emsYellowMat);
        stripe.scale.set(2.18, 0.35, 3.22);
        stripe.position.set(0, 1.05, -0.75);

        const siren = new THREE.Mesh(a.unitBox, a.sirenBlueMat);
        siren.scale.set(0.9, 0.15, 0.22);
        siren.position.set(0, 2.12, 0.65);

        v.add(cab, box, stripe, siren);
    } else {
        const body = new THREE.Mesh(a.unitBox, a.fireRedMat);
        body.scale.set(2.35, 1.85, 6.2);
        body.position.set(0, 1.25, 0);

        const stripe = new THREE.Mesh(a.unitBox, a.trimMat);
        stripe.scale.set(2.38, 0.28, 6.22);
        stripe.position.set(0, 1.0, 0);

        const cabGlass = new THREE.Mesh(a.unitBox, a.glassMat);
        cabGlass.scale.set(2.2, 0.75, 1.3);
        cabGlass.position.set(0, 1.55, 2.48);

        const siren = new THREE.Mesh(a.unitBox, a.sirenRedMat);
        siren.scale.set(1.1, 0.16, 0.24);
        siren.position.set(0, 2.25, 2.3);

        v.add(body, stripe, cabGlass, siren);

        if (type === 'ladderTruck') {
            const ladder = new THREE.Mesh(a.unitBox, a.trimMat);
            ladder.scale.set(0.85, 0.26, 5.4);
            ladder.position.set(0, 2.32, -0.35);
            v.add(ladder);
        }
    }

    [-1.35, 1.35].forEach(wz => {
        [-0.95, 0.95].forEach(wx => {
            const tire = new THREE.Mesh(a.cylGeo, a.darkMetalMat);
            tire.rotation.z = Math.PI / 2;
            tire.scale.set(0.42, 0.26, 0.42);
            tire.position.set(wx, 0.42, wz);
            v.add(tire);
        });
    });

    group.add(v);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, 1.2, z), new THREE.Vector3(2.4, 2.4, 4.8)));
}

function addPublicInstitution(group, colliders, x, z, w, h, d, wallMat, roofMat, a) {
    addBox(group, colliders, x, h * 0.5, z, w, h, d, wallMat, a, true);
    addBox(group, colliders, x, h + 0.16, z, w + 0.5, 0.32, d + 0.5, a.trimMat, a, false);
    addBox(group, colliders, x, h + 0.38, z, w * 0.85, 0.2, d * 0.85, roofMat, a, false);
}

function addCivicTree(group, x, z, a) {
    const trunk = new THREE.Mesh(a.cylGeo, a.trunkMat);
    trunk.scale.set(0.24, 2.4, 0.24);
    trunk.position.set(x, 1.2, z);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), a.treeMat);
    crown.position.set(x, 3.3, z);
    group.add(trunk, crown);
}
// מזהה אוטומטית את הפינה הצפון-מערבית (minGx, minGz) של האזור הציבורי המחובר,
// כך שבכל אזור ציבורי יופיעו בדיוק 1 עירייה, 1 משטרה, 1 כיבוי אש ו-1 בית חולים — וכל השאר מוסדות ציבוריים אחרים!
function getCivicRole(gx, gz) {
    let minGx = gx;
    while (minGx > -23 && MapData.getRegionAt(minGx - 1, gz) === 'civic') {
        minGx--;
    }
    let minGz = gz;
    while (minGz > -23 && MapData.getRegionAt(gx, minGz - 1) === 'civic') {
        minGz--;
    }

    const dx = gx - minGx;
    const dz = gz - minGz;

    if (dx === 1 && dz === 1) return 'cityHall';
    if (dx === 0 && dz === 1) return 'police';
    if (dx === 2 && dz === 1) return 'fire';
    if (dx === 1 && dz === 0) return 'hospital';
    return 'institution';
}

export function buildCivicSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getCivicAssets();

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(75, 75, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    const role = getCivicRole(gx, gz);

    if (role === 'cityHall') {
        // === 1. העירייה המרכזית (אחת בלבד בכל אזור ציבורי!) ===
        const frontLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
        frontLawn.scale.set(34, 14, 1);
        frontLawn.rotation.x = -Math.PI / 2;
        frontLawn.position.set(bx, 0.08, bz + 16);
        group.add(frontLawn);

        addBox(group, colliders, bx, 0.25, bz - 2, 34, 0.5, 18, a.trimMat, a, false);
        addBox(group, colliders, bx, 5.5, bz - 4, 22, 10.0, 13, a.stoneWhiteMat, a, true);
        addBox(group, colliders, bx - 15.5, 4.2, bz - 3, 9.5, 7.4, 11.5, a.stoneCreamMat, a, true);
        addBox(group, colliders, bx + 15.5, 4.2, bz - 3, 9.5, 7.4, 11.5, a.stoneCreamMat, a, true);

        addBox(group, colliders, bx, 10.75, bz - 4, 23.0, 0.5, 14.0, a.trimMat, a, false);
        addBox(group, colliders, bx - 15.5, 8.1, bz - 3, 10.2, 0.4, 12.2, a.trimMat, a, false);
        addBox(group, colliders, bx + 15.5, 8.1, bz - 3, 10.2, 0.4, 12.2, a.trimMat, a, false);

        [-8.4, -5.6, -2.8, 0, 2.8, 5.6, 8.4].forEach(ox => {
            const col = new THREE.Mesh(a.cylGeo, a.trimMat);
            col.scale.set(0.45, 9.5, 0.45);
            col.position.set(bx + ox, 5.25, bz + 2.8);
            group.add(col);
        });

        addBox(group, colliders, bx, 13.5, bz - 4, 5.4, 5.0, 5.4, a.stoneWhiteMat, a, false);
        addBox(group, colliders, bx, 16.2, bz - 4, 6.0, 0.4, 6.0, a.trimMat, a, false);
        const clock = new THREE.Mesh(a.unitPlane, a.clockMat);
        clock.scale.set(3.2, 3.2, 1);
        clock.position.set(bx, 13.8, bz - 1.28);
        group.add(clock);

        const dome = new THREE.Mesh(a.domeGeo, a.goldMat);
        dome.scale.set(2.4, 2.0, 2.4);
        dome.position.set(bx, 16.4, bz - 4);
        group.add(dome);

        addPublicInstitution(group, colliders, bx - 16, bz + 17, 15, 5.5, 9.5, a.stoneSandMat, a.roofTerracottaMat, a);
        addCivicTree(group, bx + 21, bz + 15, a);
        addCivicTree(group, bx + 21, bz + 22, a);

    } else if (role === 'police') {
        // === 2. תחנת משטרה מפוארת + ניידות + מסוק משטרתי ===
        const lot = new THREE.Mesh(a.unitPlane, a.asphaltMat);
        lot.scale.set(24, 15, 1);
        lot.rotation.x = -Math.PI / 2;
        lot.position.set(bx - 10, 0.08, bz + 13);
        group.add(lot);

        addBox(group, colliders, bx - 9, 4.5, bz - 10, 22, 9.0, 14, a.stoneWhiteMat, a, true);
        addBox(group, colliders, bx - 9, 9.25, bz - 10, 22.8, 0.5, 14.8, a.policeBlueMat, a, false);
        addBox(group, colliders, bx - 9, 2.2, bz - 2.6, 8.5, 4.4, 1.6, a.glassMat, a, false);

        const pad = new THREE.Mesh(a.unitPlane, a.helipadMat);
        pad.scale.set(9.5, 9.5, 1);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(bx - 9, 9.52, bz - 10);
        group.add(pad);
        addHelicopter(group, bx - 9, 9.54, bz - 10, 0.35, a.policeBlueMat, a.trimMat, a);

        [-16, -10, -4].forEach(nx => {
            addServiceVehicle(group, colliders, bx + nx, bz + 13, 0, 'police', a);
        });

        addPublicInstitution(group, colliders, bx + 16, bz - 8, 12, 6.2, 16, a.stoneCreamMat, a.roofSlateMat, a);
        addPublicInstitution(group, colliders, bx + 15, bz + 14, 14, 5.2, 10, a.stoneSandMat, a.roofTerracottaMat, a);
        addCivicTree(group, bx - 23, bz + 13, a);

    } else if (role === 'fire') {
        // === 3. תחנת כיבוי אש מרשימה + כבאיות + מגדל אימונים + מסוק כיבוי ===
        const apron = new THREE.Mesh(a.unitPlane, a.asphaltMat);
        apron.scale.set(26, 16, 1);
        apron.rotation.x = -Math.PI / 2;
        apron.position.set(bx - 9, 0.08, bz + 11);
        group.add(apron);

        addBox(group, colliders, bx - 9, 4.2, bz - 10, 23, 8.4, 14, a.stoneCreamMat, a, true);
        addBox(group, colliders, bx - 9, 8.65, bz - 10, 23.8, 0.5, 14.8, a.fireRedMat, a, false);
        [-16.5, -9, -1.5].forEach(gxDoor => {
            addBox(group, colliders, bx + gxDoor, 2.4, bz - 2.9, 4.4, 4.8, 0.3, a.darkMetalMat, a, false);
        });

        addBox(group, colliders, bx - 23, 7.5, bz - 12, 5.0, 15.0, 5.0, a.fireRedMat, a, true);
        addBox(group, colliders, bx - 23, 15.2, bz - 12, 5.5, 0.4, 5.5, a.trimMat, a, false);

        const pad = new THREE.Mesh(a.unitPlane, a.helipadMat);
        pad.scale.set(9.5, 9.5, 1);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(bx - 8, 8.92, bz - 10);
        group.add(pad);
        addHelicopter(group, bx - 8, 8.94, bz - 10, -0.4, a.fireRedMat, a.emsYellowMat, a);

        addServiceVehicle(group, colliders, bx - 16.5, bz + 10, 0, 'fireTruck', a);
        addServiceVehicle(group, colliders, bx - 9.0,  bz + 10, 0, 'ladderTruck', a);
        addServiceVehicle(group, colliders, bx - 1.5,  bz + 10, 0, 'fireTruck', a);

        addPublicInstitution(group, colliders, bx + 16, bz - 9, 12, 6.8, 17, a.stoneSandMat, a.roofSlateMat, a);
        addPublicInstitution(group, colliders, bx + 15, bz + 15, 14, 5.4, 10, a.stoneWhiteMat, a.roofTerracottaMat, a);

    } else if (role === 'hospital') {
        // === 4. בית חולים מרכזי + אמבולנסים + מסוק פינוי רפואי ===
        const ambBay = new THREE.Mesh(a.unitPlane, a.asphaltMat);
        ambBay.scale.set(22, 14, 1);
        ambBay.rotation.x = -Math.PI / 2;
        ambBay.position.set(bx - 10, 0.08, bz + 13);
        group.add(ambBay);

        addBox(group, colliders, bx - 9, 5.2, bz - 10, 24, 10.4, 15, a.stoneWhiteMat, a, true);
        addBox(group, colliders, bx - 9, 10.65, bz - 10, 24.8, 0.5, 15.8, a.trimMat, a, false);
        addBox(group, colliders, bx - 9, 7.6, bz - 2.4, 0.9, 2.8, 0.25, a.fireRedMat, a, false);
        addBox(group, colliders, bx - 9, 7.6, bz - 2.4, 2.8, 0.9, 0.25, a.fireRedMat, a, false);

        const pad = new THREE.Mesh(a.unitPlane, a.helipadMat);
        pad.scale.set(9.5, 9.5, 1);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(bx - 9, 10.92, bz - 10);
        group.add(pad);
        addHelicopter(group, bx - 9, 10.94, bz - 10, 0.2, a.trimMat, a.fireRedMat, a);

        [-16, -10, -4].forEach(ax => {
            addServiceVehicle(group, colliders, bx + ax, bz + 13, 0, 'ambulance', a);
        });

        addPublicInstitution(group, colliders, bx + 16, bz - 8, 12, 6.5, 17, a.stoneCreamMat, a.roofSlateMat, a);
        addPublicInstitution(group, colliders, bx + 15, bz + 15, 14, 5.0, 10, a.stoneSandMat, a.roofTerracottaMat, a);
        addCivicTree(group, bx - 23, bz + 14, a);

    } else {
        // === 5. כל שאר המשבצות: מבנים מוסדיים ציבוריים (אוניברסיטה, בית ספר, ספרייה ומתנ"ס) ===
        const instSub = Math.abs(gx + gz * 2 + idx) % 2;

        if (instSub === 0) {
            // קמפוס אוניברסיטה / מכללה עם חצר דשא מרכזית
            const campusLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
            campusLawn.scale.set(22, 22, 1);
            campusLawn.rotation.x = -Math.PI / 2;
            campusLawn.position.set(bx, 0.08, bz);
            group.add(campusLawn);

            addPublicInstitution(group, colliders, bx, bz - 17, 28, 7.5, 11, a.stoneWhiteMat, a.roofTerracottaMat, a);
            addPublicInstitution(group, colliders, bx - 17, bz + 4, 11, 6.5, 22, a.stoneCreamMat, a.roofSlateMat, a);
            addPublicInstitution(group, colliders, bx + 17, bz + 4, 11, 6.5, 22, a.stoneSandMat, a.roofTerracottaMat, a);

            addCivicTree(group, bx - 6, bz - 6, a);
            addCivicTree(group, bx + 6, bz + 6, a);
        } else {
            // בית ספר ומתנ"ס ציבורי עם מגרש ספורט וחצר מוצלת
            addPublicInstitution(group, colliders, bx - 12, bz - 12, 22, 6.8, 12, a.stoneCreamMat, a.roofTerracottaMat, a);
            addPublicInstitution(group, colliders, bx + 14, bz - 10, 14, 5.5, 16, a.stoneSandMat, a.roofSlateMat, a);

            // מגרש ספורט כחול-ירוק בחצר בית הספר
            const court = new THREE.Mesh(a.unitPlane, a.courtMat);
            court.scale.set(20, 13, 1);
            court.rotation.x = -Math.PI / 2;
            court.position.set(bx - 10, 0.08, bz + 12);
            group.add(court);

            addCivicTree(group, bx + 8, bz + 12, a);
            addCivicTree(group, bx + 16, bz + 12, a);
            addCivicTree(group, bx + 12, bz + 19, a);
        }
    }
}
