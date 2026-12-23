import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedCivicAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// רחבת אבן ציבורית מרוצפת ונקייה בגוון חם
function createCivicPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#dad2c5';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    ctx.strokeStyle = 'rgba(120, 110, 96, 0.22)';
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

// מרקם אבן ציבורית חלק ונקי — ללא חלונות מצוירים כלל!
function createCivicStoneTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 12; i++) {
        const px = (i * 67 + 19) % size;
        const py = (i * 113 + 29) % size;
        const rad = 22 + (i % 4) * 8;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? darkHex : lightHex);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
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

function createPedimentGeo() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0, 1);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    geo.translate(0, 0, -0.5);
    return geo;
}

function getCivicAssets() {
    if (cachedCivicAssets) return cachedCivicAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 16));
    const sphereGeo = markShared(new THREE.SphereGeometry(1, 16, 12));
    const domeGeo = markShared(new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5));
    const pedimentGeo = markShared(createPedimentGeo());

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createCivicPlazaTex(), roughness: 0.88 }));
    const grassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x487a38, roughness: 0.92 }));
    const asphaltMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 }));

    // חומרי אבן ציבוריים נקיים ומכובדים — ללא חלונות מצוירים
    const stoneWhiteMat = markShared(new THREE.MeshStandardMaterial({ map: createCivicStoneTex('#f7f2e8', 'rgba(210,198,176,0.2)', 'rgba(255,255,255,0.25)'), roughness: 0.78 }));
    const stoneCreamMat = markShared(new THREE.MeshStandardMaterial({ map: createCivicStoneTex('#efe5d4', 'rgba(200,184,158,0.2)', 'rgba(255,250,240,0.25)'), roughness: 0.82 }));
    const stoneSandMat = markShared(new THREE.MeshStandardMaterial({ map: createCivicStoneTex('#e4d7c3', 'rgba(190,174,148,0.2)', 'rgba(255,248,238,0.25)'), roughness: 0.84 }));
    const trimMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfcfaf5, roughness: 0.7 }));
    const glassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.2, metalness: 0.4 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 }));
    const roofTerracottaMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb34b2e, roughness: 0.78 }));

    // חומרי רכבי שירות ומסוקים
    const vehicleWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.15 }));
    const policeBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.32, metalness: 0.25 }));
    const fireRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.32, metalness: 0.2 }));
    const emsOrangeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.35 }));
    const sirenBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55 }));
    const sirenRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 0.55 }));
    const headlightMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.4 }));
    const tireMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
    const rimSilverMat = markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.6 }));
    const goldDomeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xc8963e, roughness: 0.45, metalness: 0.4 }));

    const helipadMat = markShared(new THREE.MeshStandardMaterial({ map: createHelipadTex(), roughness: 0.8 }));
    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const treeMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3d6e29, roughness: 0.78, flatShading: true }));

    cachedCivicAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, domeGeo, pedimentGeo,
        plazaMat, grassMat, asphaltMat,
        stoneWhiteMat, stoneCreamMat, stoneSandMat, trimMat, glassMat, roofSlateMat, roofTerracottaMat,
        vehicleWhiteMat, policeBlueMat, fireRedMat, emsOrangeMat, sirenBlueMat, sirenRedMat,
        headlightMat, tireMat, rimSilverMat, goldDomeMat, helipadMat, trunkMat, treeMat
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

function addRealisticHelicopter(group, x, y, z, rotY, mainMat, stripeMat, a) {
    const h = new THREE.Group();
    h.position.set(x, y, z);
    h.rotation.y = rotY;

    const fuselage = new THREE.Mesh(a.sphereGeo, mainMat);
    fuselage.scale.set(0.95, 0.82, 1.85);
    fuselage.position.set(0, 1.05, 0.15);

    const cockpit = new THREE.Mesh(a.sphereGeo, a.glassMat);
    cockpit.scale.set(0.86, 0.7, 1.25);
    cockpit.position.set(0, 1.0, 0.95);

    const stripe = new THREE.Mesh(a.cylGeo, stripeMat);
    stripe.rotation.x = Math.PI / 2;
    stripe.scale.set(0.96, 1.6, 0.25);
    stripe.position.set(0, 0.92, 0.1);

    const tailBoom = new THREE.Mesh(a.cylGeo, mainMat);
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.scale.set(0.22, 2.5, 0.22);
    tailBoom.position.set(0, 1.25, -2.2);

    const tailFin = new THREE.Mesh(a.unitBox, stripeMat);
    tailFin.scale.set(0.1, 0.95, 0.55);
    tailFin.position.set(0, 1.55, -3.35);
    tailFin.rotation.x = -0.25;

    const tailRotor = new THREE.Mesh(a.unitBox, a.tireMat);
    tailRotor.scale.set(0.05, 0.95, 0.12);
    tailRotor.position.set(0.12, 1.55, -3.35);

    [-0.68, 0.68].forEach(sx => {
        const skid = new THREE.Mesh(a.cylGeo, a.tireMat);
        skid.rotation.x = Math.PI / 2;
        skid.scale.set(0.05, 2.9, 0.05);
        skid.position.set(sx, 0.06, 0.15);
        h.add(skid);

        [-0.65, 0.85].forEach(sz => {
            const strut = new THREE.Mesh(a.cylGeo, a.tireMat);
            strut.scale.set(0.04, 0.55, 0.04);
            strut.position.set(sx * 0.85, 0.32, sz);
            strut.rotation.z = sx > 0 ? 0.28 : -0.28;
            h.add(strut);
        });
    });

    const mast = new THREE.Mesh(a.cylGeo, a.tireMat);
    mast.scale.set(0.12, 0.35, 0.12);
    mast.position.set(0, 1.92, 0.1);

    [0.35, 0.35 + Math.PI / 2].forEach(ang => {
        const blade = new THREE.Mesh(a.unitBox, a.tireMat);
        blade.scale.set(6.4, 0.04, 0.18);
        blade.position.set(0, 2.1, 0.1);
        blade.rotation.y = ang;
        h.add(blade);
    });

    h.add(fuselage, cockpit, stripe, tailBoom, tailFin, tailRotor, mast);
    group.add(h);
}

function addRealisticVehicle(group, colliders, x, z, rotY, type, a) {
    const v = new THREE.Group();
    v.position.set(x, 0.08, z);
    v.rotation.y = rotY;

    const addWheel = (wx, wz, r = 0.38, w = 0.24) => {
        const tire = new THREE.Mesh(a.cylGeo, a.tireMat);
        tire.rotation.z = Math.PI / 2;
        tire.scale.set(r, w, r);
        tire.position.set(wx, r, wz);

        const rim = new THREE.Mesh(a.cylGeo, a.rimSilverMat);
        rim.rotation.z = Math.PI / 2;
        rim.scale.set(r * 0.55, w + 0.02, r * 0.55);
        rim.position.set(wx, r, wz);
        v.add(tire, rim);
    };

    if (type === 'police') {
        const chassis = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        chassis.scale.set(1.88, 0.56, 4.35);
        chassis.position.set(0, 0.56, 0);

        const stripe = new THREE.Mesh(a.unitBox, a.policeBlueMat);
        stripe.scale.set(1.91, 0.2, 4.37);
        stripe.position.set(0, 0.56, 0);

        const cabin = new THREE.Mesh(a.unitBox, a.glassMat);
        cabin.scale.set(1.62, 0.52, 2.15);
        cabin.position.set(0, 1.08, -0.2);

        const roof = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        roof.scale.set(1.58, 0.1, 1.85);
        roof.position.set(0, 1.36, -0.22);

        const barB = new THREE.Mesh(a.unitBox, a.sirenBlueMat);
        barB.scale.set(0.45, 0.12, 0.2);
        barB.position.set(-0.3, 1.46, -0.2);

        const barR = new THREE.Mesh(a.unitBox, a.sirenRedMat);
        barR.scale.set(0.45, 0.12, 0.2);
        barR.position.set(0.3, 1.46, -0.2);

        [-0.65, 0.65].forEach(hx => {
            const hl = new THREE.Mesh(a.unitBox, a.headlightMat);
            hl.scale.set(0.32, 0.16, 0.08);
            hl.position.set(hx, 0.62, 2.18);
            v.add(hl);
        });

        v.add(chassis, stripe, cabin, roof, barB, barR);
        [-0.92, 0.92].forEach(wx => { addWheel(wx, 1.35, 0.36, 0.22); addWheel(wx, -1.35, 0.36, 0.22); });

    } else if (type === 'ambulance') {
        const hood = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        hood.scale.set(2.05, 0.85, 1.1);
        hood.position.set(0, 0.72, 1.75);

        const cab = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        cab.scale.set(2.05, 1.45, 1.0);
        cab.position.set(0, 1.05, 1.05);

        const windshield = new THREE.Mesh(a.unitBox, a.glassMat);
        windshield.scale.set(1.88, 0.65, 0.12);
        windshield.position.set(0, 1.32, 1.54);

        const medBox = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        medBox.scale.set(2.22, 1.78, 3.15);
        medBox.position.set(0, 1.22, -0.95);

        const stripe = new THREE.Mesh(a.unitBox, a.emsOrangeMat);
        stripe.scale.set(2.25, 0.32, 3.17);
        stripe.position.set(0, 1.1, -0.95);

        const siren = new THREE.Mesh(a.unitBox, a.sirenBlueMat);
        siren.scale.set(1.0, 0.14, 0.22);
        siren.position.set(0, 2.16, -0.75);

        [-0.72, 0.72].forEach(hx => {
            const hl = new THREE.Mesh(a.unitBox, a.headlightMat);
            hl.scale.set(0.34, 0.18, 0.08);
            hl.position.set(hx, 0.72, 2.31);
            v.add(hl);
        });

        v.add(hood, cab, windshield, medBox, stripe, siren);
        [-1.02, 1.02].forEach(wx => { addWheel(wx, 1.45, 0.4, 0.25); addWheel(wx, -1.55, 0.4, 0.25); });

    } else {
        const chassis = new THREE.Mesh(a.unitBox, a.tireMat);
        chassis.scale.set(2.3, 0.35, 6.6);
        chassis.position.set(0, 0.52, 0);

        const cab = new THREE.Mesh(a.unitBox, a.fireRedMat);
        cab.scale.set(2.42, 1.75, 1.85);
        cab.position.set(0, 1.45, 2.25);

        const windshield = new THREE.Mesh(a.unitBox, a.glassMat);
        windshield.scale.set(2.24, 0.78, 0.12);
        windshield.position.set(0, 1.65, 3.16);

        const rearBody = new THREE.Mesh(a.unitBox, a.fireRedMat);
        rearBody.scale.set(2.42, 1.65, 4.55);
        rearBody.position.set(0, 1.4, -0.95);

        [-1.22, 1.22].forEach(sx => {
            const shutter = new THREE.Mesh(a.unitBox, a.rimSilverMat);
            shutter.scale.set(0.06, 1.15, 3.8);
            shutter.position.set(sx, 1.35, -0.95);
            v.add(shutter);
        });

        const siren = new THREE.Mesh(a.unitBox, a.sirenRedMat);
        siren.scale.set(1.2, 0.15, 0.24);
        siren.position.set(0, 2.38, 2.75);

        [-0.82, 0.82].forEach(hx => {
            const hl = new THREE.Mesh(a.unitBox, a.headlightMat);
            hl.scale.set(0.36, 0.18, 0.08);
            hl.position.set(hx, 0.85, 3.18);
            v.add(hl);
        });

        v.add(chassis, cab, windshield, rearBody, siren);

        if (type === 'ladderTruck') {
            [-0.36, 0.36].forEach(lx => {
                const rail = new THREE.Mesh(a.unitBox, a.rimSilverMat);
                rail.scale.set(0.08, 0.16, 5.6);
                rail.position.set(lx, 2.34, -0.45);
                v.add(rail);
            });
            for (let lz = -3.0; lz <= 2.1; lz += 0.55) {
                const rung = new THREE.Mesh(a.unitBox, a.rimSilverMat);
                rung.scale.set(0.72, 0.06, 0.08);
                rung.position.set(0, 2.34, lz);
                v.add(rung);
            }
        }

        [-1.12, 1.12].forEach(wx => {
            addWheel(wx, 2.25, 0.48, 0.28);
            addWheel(wx, -1.25, 0.48, 0.28);
            addWheel(wx, -2.35, 0.48, 0.28);
        });
    }

    group.add(v);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, 1.2, z), new THREE.Vector3(2.5, 2.4, 5.2)));
}

// מבנה מוסדי נקי ומכובד עם כרכוב אבן וקורה ארכיטקטונית — ללא חלונות מצוירים
function addPublicInstitution(group, colliders, x, z, w, h, d, wallMat, roofMat, a) {
    addBox(group, colliders, x, h * 0.5, z, w, h, d, wallMat, a, true);
    addBox(group, colliders, x, h + 0.16, z, w + 0.55, 0.32, d + 0.55, a.trimMat, a, false);
    addBox(group, colliders, x, h + 0.38, z, w * 0.88, 0.18, d * 0.88, roofMat, a, false);
}

function addCivicTree(group, x, z, a) {
    const trunk = new THREE.Mesh(a.cylGeo, a.trunkMat);
    trunk.scale.set(0.24, 2.4, 0.24);
    trunk.position.set(x, 1.2, z);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), a.treeMat);
    crown.position.set(x, 3.3, z);
    group.add(trunk, crown);
}
// חלוקה מדויקת לכל אזור ציבורי: 1 עירייה, 1 בית משפט, 1 משטרה, 1 כיבוי אש, 1 בית חולים — וכל השאר מוסדות ציבוריים אחרים!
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
    if (dx === 1 && dz === 2) return 'courthouse';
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
        // === 1. היכל העירייה המרכזי — עומד לבדו במשבצת ללא מבנים נוספים ===
        const frontLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
        frontLawn.scale.set(40, 18, 1);
        frontLawn.rotation.x = -Math.PI / 2;
        frontLawn.position.set(bx, 0.08, bz + 15);
        group.add(frontLawn);

        // מדרגות כניסה מדורגות
        addBox(group, colliders, bx, 0.18, bz + 2.5, 26, 0.36, 6, a.trimMat, a, false);
        addBox(group, colliders, bx, 0.45, bz + 0.5, 24, 0.45, 5, a.stoneWhiteMat, a, false);

        // גוף העירייה המרכזי + שני אגפים
        addBox(group, colliders, bx, 5.6, bz - 6, 22, 10.4, 13, a.stoneWhiteMat, a, true);
        addBox(group, colliders, bx - 15.5, 4.3, bz - 5, 9.5, 7.8, 11.5, a.stoneCreamMat, a, true);
        addBox(group, colliders, bx + 15.5, 4.3, bz - 5, 9.5, 7.8, 11.5, a.stoneCreamMat, a, true);

        // כרכובי גג + גמלון קלאסי משולש מעל שדרת העמודים
        addBox(group, colliders, bx, 11.05, bz - 6, 23.0, 0.5, 14.0, a.trimMat, a, false);
        addBox(group, colliders, bx - 15.5, 8.4, bz - 5, 10.2, 0.4, 12.2, a.trimMat, a, false);
        addBox(group, colliders, bx + 15.5, 8.4, bz - 5, 10.2, 0.4, 12.2, a.trimMat, a, false);

        const pediment = new THREE.Mesh(a.pedimentGeo, a.trimMat);
        pediment.scale.set(20.5, 2.6, 2.2);
        pediment.position.set(bx, 11.3, bz + 1.2);
        group.add(pediment);

        // שדרת 8 עמודים לבנים מרשימים עם בסיס וכותרת
        [-8.75, -6.25, -3.75, -1.25, 1.25, 3.75, 6.25, 8.75].forEach(ox => {
            addBox(group, colliders, bx + ox, 0.9, bz + 1.2, 1.1, 0.45, 1.1, a.trimMat, a, false);
            const col = new THREE.Mesh(a.cylGeo, a.trimMat);
            col.scale.set(0.42, 9.5, 0.42);
            col.position.set(bx + ox, 5.85, bz + 1.2);
            group.add(col);
            addBox(group, colliders, bx + ox, 10.8, bz + 1.2, 1.2, 0.45, 1.2, a.trimMat, a, false);
        });

        // תוף כיפה מרכזי + כיפה
        const drum = new THREE.Mesh(a.cylGeo, a.stoneWhiteMat);
        drum.scale.set(3.4, 2.6, 3.4);
        drum.position.set(bx, 12.6, bz - 6);
        const dome = new THREE.Mesh(a.domeGeo, a.goldDomeMat);
        dome.scale.set(3.3, 2.8, 3.3);
        dome.position.set(bx, 13.9, bz - 6);
        group.add(drum, dome);

        // שדרת עצים ייצוגית משני צדי הכיכר
        [[-22, 12], [-22, 20], [22, 12], [22, 20]].forEach(([tx, tz]) => {
            addCivicTree(group, bx + tx, bz + tz, a);
        });

    } else if (role === 'courthouse') {
        // === 2. היכל בית המשפט (באחת המשבצות) ===
        const courtLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
        courtLawn.scale.set(36, 14, 1);
        courtLawn.rotation.x = -Math.PI / 2;
        courtLawn.position.set(bx, 0.08, bz + 16);
        group.add(courtLawn);

        // גרם מדרגות רחב ומכובד לבית המשפט
        addBox(group, colliders, bx, 0.2, bz + 3.0, 28, 0.4, 6.5, a.trimMat, a, false);
        addBox(group, colliders, bx, 0.5, bz + 1.0, 26, 0.4, 5.0, a.stoneSandMat, a, false);

        // היכל המשפט המרכזי + אגפי אולמות דיונים
        addBox(group, colliders, bx, 5.2, bz - 6, 24, 9.2, 13, a.stoneCreamMat, a, true);
        addBox(group, colliders, bx - 16, 4.0, bz - 5, 8.5, 6.8, 11, a.stoneSandMat, a, true);
        addBox(group, colliders, bx + 16, 4.0, bz - 5, 8.5, 6.8, 11, a.stoneSandMat, a, true);

        addBox(group, colliders, bx, 10.05, bz - 6, 25.0, 0.5, 14.0, a.trimMat, a, false);
        addBox(group, colliders, bx - 16, 7.6, bz - 5, 9.2, 0.4, 11.6, a.trimMat, a, false);
        addBox(group, colliders, bx + 16, 7.6, bz - 5, 9.2, 0.4, 11.6, a.trimMat, a, false);

        // גמלון קלאסי + 6 עמודים מרובעים/עגולים בחזית בית המשפט
        const pediment = new THREE.Mesh(a.pedimentGeo, a.trimMat);
        pediment.scale.set(22.0, 2.4, 2.2);
        pediment.position.set(bx, 10.3, bz + 1.2);
        group.add(pediment);

        [-8.5, -5.1, -1.7, 1.7, 5.1, 8.5].forEach(ox => {
            const col = new THREE.Mesh(a.cylGeo, a.trimMat);
            col.scale.set(0.45, 8.6, 0.45);
            col.position.set(bx + ox, 5.2, bz + 1.2);
            group.add(col);
        });

        [[-21, 14], [21, 14]].forEach(([tx, tz]) => addCivicTree(group, bx + tx, bz + tz, a));

    } else if (role === 'police') {
        // === 3. תחנת משטרה מפוארת + ניידות + מסוק משטרתי ===
        const lot = new THREE.Mesh(a.unitPlane, a.asphaltMat);
        lot.scale.set(24, 15, 1);
        lot.rotation.x = -Math.PI / 2;
        lot.position.set(bx - 10, 0.08, bz + 13);
        group.add(lot);

        addBox(group, colliders, bx - 9, 4.6, bz - 10, 22, 9.2, 14, a.stoneWhiteMat, a, true);
        addBox(group, colliders, bx - 9, 9.45, bz - 10, 22.8, 0.5, 14.8, a.policeBlueMat, a, false);
        addBox(group, colliders, bx - 9, 2.3, bz - 2.6, 8.8, 4.6, 1.6, a.glassMat, a, false);
        addBox(group, colliders, bx - 9, 4.75, bz - 2.6, 9.4, 0.35, 2.0, a.trimMat, a, false);

        const pad = new THREE.Mesh(a.unitPlane, a.helipadMat);
        pad.scale.set(9.5, 9.5, 1);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(bx - 9, 9.72, bz - 10);
        group.add(pad);
        addRealisticHelicopter(group, bx - 9, 9.74, bz - 10, 0.35, a.policeBlueMat, a.trimMat, a);

        [-16, -10, -4].forEach(nx => {
            addRealisticVehicle(group, colliders, bx + nx, bz + 13, 0, 'police', a);
        });

        addPublicInstitution(group, colliders, bx + 16, bz - 8, 12, 6.4, 16, a.stoneCreamMat, a.roofSlateMat, a);
        addPublicInstitution(group, colliders, bx + 15, bz + 14, 14, 5.4, 10, a.stoneSandMat, a.roofTerracottaMat, a);
        addCivicTree(group, bx - 23, bz + 13, a);

    } else if (role === 'fire') {
        // === 4. תחנת כיבוי אש מרשימה + כבאיות עם סולם + מגדל אימונים + מסוק כיבוי ===
        const apron = new THREE.Mesh(a.unitPlane, a.asphaltMat);
        apron.scale.set(26, 16, 1);
        apron.rotation.x = -Math.PI / 2;
        apron.position.set(bx - 9, 0.08, bz + 11);
        group.add(apron);

        addBox(group, colliders, bx - 9, 4.3, bz - 10, 23, 8.6, 14, a.stoneCreamMat, a, true);
        addBox(group, colliders, bx - 9, 8.85, bz - 10, 23.8, 0.5, 14.8, a.fireRedMat, a, false);
        [-16.5, -9, -1.5].forEach(gxDoor => {
            addBox(group, colliders, bx + gxDoor, 2.5, bz - 2.9, 4.5, 5.0, 0.3, a.glassMat, a, false);
            addBox(group, colliders, bx + gxDoor, 5.15, bz - 2.85, 4.8, 0.25, 0.4, a.trimMat, a, false);
        });

        addBox(group, colliders, bx - 23, 7.6, bz - 12, 5.0, 15.2, 5.0, a.stoneSandMat, a, true);
        addBox(group, colliders, bx - 23, 15.4, bz - 12, 5.5, 0.45, 5.5, a.fireRedMat, a, false);

        const pad = new THREE.Mesh(a.unitPlane, a.helipadMat);
        pad.scale.set(9.5, 9.5, 1);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(bx - 8, 9.12, bz - 10);
        group.add(pad);
        addRealisticHelicopter(group, bx - 8, 9.14, bz - 10, -0.4, a.fireRedMat, a.trimMat, a);

        addRealisticVehicle(group, colliders, bx - 16.5, bz + 10, 0, 'fireTruck', a);
        addRealisticVehicle(group, colliders, bx - 9.0,  bz + 10, 0, 'ladderTruck', a);
        addRealisticVehicle(group, colliders, bx - 1.5,  bz + 10, 0, 'fireTruck', a);

        addPublicInstitution(group, colliders, bx + 16, bz - 9, 12, 6.8, 17, a.stoneSandMat, a.roofSlateMat, a);
        addPublicInstitution(group, colliders, bx + 15, bz + 15, 14, 5.4, 10, a.stoneCreamMat, a.roofTerracottaMat, a);

    } else if (role === 'hospital') {
        // === 5. בית חולים מרכזי + אמבולנסים + מסוק פינוי רפואי ===
        const ambBay = new THREE.Mesh(a.unitPlane, a.asphaltMat);
        ambBay.scale.set(22, 14, 1);
        ambBay.rotation.x = -Math.PI / 2;
        ambBay.position.set(bx - 10, 0.08, bz + 13);
        group.add(ambBay);

        addBox(group, colliders, bx - 9, 6.5, bz - 11, 24, 13.0, 14, a.stoneWhiteMat, a, true);
        addBox(group, colliders, bx - 9, 13.25, bz - 11, 24.8, 0.5, 14.8, a.trimMat, a, false);
        addBox(group, colliders, bx - 9, 2.2, bz - 2.6, 12, 4.4, 3.2, a.trimMat, a, true);
        addBox(group, colliders, bx - 9, 4.55, bz - 2.6, 12.6, 0.35, 3.6, a.emsOrangeMat, a, false);

        // סמל רפואה אדום על קיר בית החולים
        addBox(group, colliders, bx - 9, 9.5, bz - 3.9, 0.9, 2.8, 0.25, a.fireRedMat, a, false);
        addBox(group, colliders, bx - 9, 9.5, bz - 3.9, 2.8, 0.9, 0.25, a.fireRedMat, a, false);

        const pad = new THREE.Mesh(a.unitPlane, a.helipadMat);
        pad.scale.set(9.5, 9.5, 1);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(bx - 9, 13.52, bz - 11);
        group.add(pad);
        addRealisticHelicopter(group, bx - 9, 13.54, bz - 11, 0.2, a.vehicleWhiteMat, a.fireRedMat, a);

        [-16, -10, -4].forEach(ax => {
addRealisticVehicle(group, colliders, bx + ax, bz + 13, 0, 'ambulance', a);
});
addPublicInstitution(group, colliders, bx + 16, bz - 8, 12, 6.8, 17, a.stoneCreamMat, a.roofSlateMat, a);
addPublicInstitution(group, colliders, bx + 15, bz + 15, 14, 5.4, 10, a.stoneSandMat, a.roofTerracottaMat, a);
addCivicTree(group, bx - 23, bz + 14, a);
} else {
// === 6. שאר המשבצות: מבנים מוסדיים ציבוריים נקיים (קמפוס אוניברסיטה, ספרייה ובית ספר) — ללא בריכות! ===
const instSub = Math.abs(gx + gz * 2 + idx) % 2;
if (instSub === 0) {
const campusLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
campusLawn.scale.set(22, 22, 1);
campusLawn.rotation.x = -Math.PI / 2;
campusLawn.position.set(bx, 0.08, bz);
group.add(campusLawn);
addPublicInstitution(group, colliders, bx, bz - 17, 28, 7.8, 11, a.stoneCreamMat, a.roofTerracottaMat, a);
addPublicInstitution(group, colliders, bx - 17, bz + 4, 11, 6.8, 22, a.stoneWhiteMat, a.roofSlateMat, a);
addPublicInstitution(group, colliders, bx + 17, bz + 4, 11, 6.8, 22, a.stoneSandMat, a.roofTerracottaMat, a);
addCivicTree(group, bx - 6, bz - 6, a);
addCivicTree(group, bx + 6, bz + 6, a);
} else {
const schoolLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
schoolLawn.scale.set(20, 14, 1);
schoolLawn.rotation.x = -Math.PI / 2;
schoolLawn.position.set(bx - 10, 0.08, bz + 12);
group.add(schoolLawn);
addPublicInstitution(group, colliders, bx - 12, bz - 12, 22, 6.8, 12, a.stoneCreamMat, a.roofTerracottaMat, a);
addPublicInstitution(group, colliders, bx + 14, bz - 10, 14, 5.8, 16, a.stoneSandMat, a.roofSlateMat, a);
addCivicTree(group, bx + 8, bz + 12, a);
addCivicTree(group, bx + 16, bz + 12, a);
addCivicTree(group, bx + 12, bz + 19, a);
}
}
}