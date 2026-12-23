import * as THREE from 'three';

let cachedCivicAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createCivicPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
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

    ctx.strokeStyle = '#facc15';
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

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(64, 64, 60, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(61, 24, 6, 42);
    ctx.fillRect(61, 61, 32, 6);

    return new THREE.CanvasTexture(c);
}

function getCivicAssets() {
    if (cachedCivicAssets) return cachedCivicAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 14));
    const domeGeo = markShared(new THREE.SphereGeometry(1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5));

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createCivicPlazaTex(), roughness: 0.85 }));
    const grassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x487a38, roughness: 0.9 }));
    const asphaltMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 }));

    // חומרי מבנים ציבוריים נקיים והרמוניים
    const stoneWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }));
    const stoneCreamMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 0.78 }));
    const stoneSandMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.8 }));
    const trimMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }));
    const glassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.22, metalness: 0.35 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75 }));
    const roofTerracottaMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb34b2e, roughness: 0.78 }));

    // חומרי כוחות הביטחון, הצלה ורכבים
    const policeBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.25 }));
    const fireRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.2 }));
    const emsYellowMat = markShared(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 }));
    const sirenBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 }));
    const sirenRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 0.6 }));
    const darkMetalMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.4 }));
    const goldMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.5 }));

    const helipadMat = markShared(new THREE.MeshStandardMaterial({ map: createHelipadTex(), roughness: 0.8 }));
    const clockMat = markShared(new THREE.MeshStandardMaterial({ map: createClockFaceTex(), roughness: 0.5 }));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const treeMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3d6e29, roughness: 0.78, flatShading: true }));

    cachedCivicAssets = {
        unitBox, unitPlane, cylGeo, domeGeo, plazaMat, grassMat, asphaltMat,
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

// מסוק תלת-ממדי נקי (משטרה / כיבוי / רפואי)
function addHelicopter(group, x, y, z, rotY, mainMat, stripeMat, a) {
    const h = new THREE.Group();
    h.position.set(x, y, z);
    h.rotation.y = rotY;

    // גוף מסוק + חופה קדמית + זנב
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

    // מגלשי נחיתה
    [-0.65, 0.65].forEach(sx => {
        const skid = new THREE.Mesh(a.unitBox, a.darkMetalMat);
        skid.scale.set(0.1, 0.1, 3.2);
        skid.position.set(sx, 0.08, 0.1);
        h.add(skid);
    });

    // רוטור ראשי + רוטור זנב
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

// רכב שירות/חירום (ניידת משטרה / אמבולנס / כבאית)
function addServiceVehicle(group, colliders, x, z, rotY, type, a) {
    const v = new THREE.Group();
    v.position.set(x, 0.08, z);
    v.rotation.y = rotY;

    if (type === 'police') {
        const body = new THREE.Mesh(a.unitBox, a.stoneWhiteMat);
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
        const cab = new THREE.Mesh(a.unitBox, a.stoneWhiteMat);
        cab.scale.set(2.05, 1.45, 1.4);
        cab.position.set(0, 1.0, 1.55);

        const box = new THREE.Mesh(a.unitBox, a.stoneWhiteMat);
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
        // כבאית אדומה גדולה (עם או בלי סולם)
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

    // גלגלים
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

// מבנה מוסד ציבורי סתמי/משלים (אוניברסיטה, בית ספר, ספרייה)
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
