import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedCivicAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createCivicPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#969fa8';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            const alt = ((x / tile + y / tile) % 2) === 0;
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.06)' : 'rgba(30, 41, 59, 0.08)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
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

function createCarvedStoneTex(baseHex, lineHex, patchHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 14; i++) {
        const px = (i * 67 + 19) % size;
        const py = (i * 113 + 29) % size;
        const rad = 24 + (i % 4) * 8;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, patchHex);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = lineHex;
    for (let y = 0; y < size; y += 16) {
        ctx.fillRect(0, y, size, 1.5);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
}

function createHelipadTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#1e293b';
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

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createCivicPlazaTex(), roughness: 0.86 }));
    const grassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b6e2c, roughness: 0.9 }));
    const asphaltMat = markShared(new THREE.MeshStandardMaterial({ color: 0x262f3c, roughness: 0.88 }));

    const jerusalemStoneMat = markShared(new THREE.MeshStandardMaterial({
        map: createCarvedStoneTex('#d8c3a0', 'rgba(130, 104, 68, 0.25)', 'rgba(186, 158, 118, 0.25)'),
        roughness: 0.78
    }));
    const warmSandstoneMat = markShared(new THREE.MeshStandardMaterial({
        map: createCarvedStoneTex('#cbb28c', 'rgba(116, 90, 56, 0.25)', 'rgba(170, 140, 100, 0.25)'),
        roughness: 0.8
    }));
    const civicConcreteMat = markShared(new THREE.MeshStandardMaterial({
        map: createCarvedStoneTex('#cbd5e1', 'rgba(71, 85, 105, 0.22)', 'rgba(148, 163, 184, 0.22)'),
        roughness: 0.76
    }));
    const plinthDarkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 }));
    const trimIvoryMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.68 }));
    const glassCurtainMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.18, metalness: 0.45 }));
    const copperDomeMat = markShared(new THREE.MeshStandardMaterial({ color: 0x2d6a5e, roughness: 0.4, metalness: 0.45 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 }));
    const roofTerracottaMat = markShared(new THREE.MeshStandardMaterial({ color: 0x9e3b20, roughness: 0.78 }));
    const benchWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.82 }));
    const lampGlobeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.55, roughness: 0.3 }));

    const vehicleWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.15 }));
    const policeBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.3, metalness: 0.25 }));
    const fireRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.3, metalness: 0.2 }));
    const emsOrangeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35 }));
    const sirenBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 }));
    const sirenRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 0.6 }));
    const headlightMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.45 }));
    const tireMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
    const rimSilverMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.32, metalness: 0.65 }));

    const helipadMat = markShared(new THREE.MeshStandardMaterial({ map: createHelipadTex(), roughness: 0.8 }));
    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x356324, roughness: 0.78, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e4d20, roughness: 0.78, flatShading: true }));

    cachedCivicAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, domeGeo, pedimentGeo,
        plazaMat, grassMat, asphaltMat,
        jerusalemStoneMat, warmSandstoneMat, civicConcreteMat, plinthDarkMat, trimIvoryMat,
        glassCurtainMat, copperDomeMat, roofSlateMat, roofTerracottaMat, benchWoodMat, lampGlobeMat,
        vehicleWhiteMat, policeBlueMat, fireRedMat, emsOrangeMat, sirenBlueMat, sirenRedMat,
        headlightMat, tireMat, rimSilverMat, helipadMat, trunkMat, oakMat, cypressMat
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

// מבנה מוסדי נקי ומכובד ללא חלונות שחורים — עמודי אבן בולטים, קורות קומה וכרכובים
function addDetailedCivicBuilding(group, colliders, x, z, w, h, d, wallMat, roofMat, a) {
    addBox(group, colliders, x, 0.35, z, w + 0.35, 0.7, d + 0.35, a.plinthDarkMat, a, false);
    addBox(group, colliders, x, 0.7 + h * 0.5, z, w, h, d, wallMat, a, true);

    const floors = h >= 8 ? 3 : 2;
    const floorH = h / floors;
    for (let f = 1; f < floors; f++) {
        addBox(group, colliders, x, 0.7 + f * floorH, z, w + 0.36, 0.26, d + 0.36, a.trimIvoryMat, a, false);
    }

    const cols = Math.max(3, Math.floor(w / 4.2));
    for (let i = 0; i <= cols; i++) {
        const px = x - w * 0.46 + (w * 0.92 * (i / cols));
        addBox(group, colliders, px, 0.7 + h * 0.5, z + d * 0.5 + 0.1, 0.48, h, 0.24, a.trimIvoryMat, a, false);
        addBox(group, colliders, px, 0.7 + h * 0.5, z - d * 0.5 - 0.1, 0.48, h, 0.24, a.trimIvoryMat, a, false);
    }

    addBox(group, colliders, x, 0.7 + h + 0.18, z, w + 0.65, 0.36, d + 0.65, a.trimIvoryMat, a, false);
    addBox(group, colliders, x, 0.7 + h + 0.44, z, w * 0.88, 0.22, d * 0.88, roofMat, a, false);
}

// ספסל גינה מעוצב + גוף תאורת רחוב כדורי חם למרחב הציבורי
function addParkBenchAndLamp(group, x, z, rotY, withLamp, a) {
    const g = new THREE.Group();
    g.position.set(x, 0.08, z);
    g.rotation.y = rotY;

    const seat = new THREE.Mesh(a.unitBox, a.benchWoodMat);
    seat.scale.set(2.1, 0.08, 0.55);
    seat.position.set(0, 0.46, 0);

    const back = new THREE.Mesh(a.unitBox, a.benchWoodMat);
    back.scale.set(2.1, 0.45, 0.08);
    back.position.set(0, 0.72, -0.24);
    back.rotation.x = -0.15;

    [-0.85, 0.85].forEach(lx => {
        const leg = new THREE.Mesh(a.unitBox, a.tireMat);
        leg.scale.set(0.1, 0.46, 0.5);
        leg.position.set(lx, 0.23, 0);
        g.add(leg);
    });

    if (withLamp) {
        const poleBase = new THREE.Mesh(a.cylGeo, a.tireMat);
        poleBase.scale.set(0.16, 0.5, 0.16);
        poleBase.position.set(1.5, 0.25, -0.15);

        const pole = new THREE.Mesh(a.cylGeo, a.tireMat);
        pole.scale.set(0.07, 3.6, 0.07);
        pole.position.set(1.5, 1.9, -0.15);

        const globe = new THREE.Mesh(a.sphereGeo, a.lampGlobeMat);
        globe.scale.set(0.28, 0.32, 0.28);
        globe.position.set(1.5, 3.85, -0.15);

        g.add(poleBase, pole, globe);
    }

    g.add(seat, back);
    group.add(g);
}
function addRealisticHelicopter(group, x, y, z, rotY, mainMat, stripeMat, a) {
    const h = new THREE.Group();
    h.position.set(x, y, z);
    h.rotation.y = rotY;

    const fuselage = new THREE.Mesh(a.sphereGeo, mainMat);
    fuselage.scale.set(0.95, 0.82, 1.85);
    fuselage.position.set(0, 1.05, 0.15);

    const cockpit = new THREE.Mesh(a.sphereGeo, a.glassCurtainMat);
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

        const bumper = new THREE.Mesh(a.unitBox, a.tireMat);
        bumper.scale.set(1.92, 0.22, 0.16);
        bumper.position.set(0, 0.42, 2.2);

        const cabin = new THREE.Mesh(a.unitBox, a.glassCurtainMat);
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

        v.add(chassis, stripe, bumper, cabin, roof, barB, barR);
        [-0.92, 0.92].forEach(wx => { addWheel(wx, 1.35, 0.36, 0.22); addWheel(wx, -1.35, 0.36, 0.22); });

    } else if (type === 'ambulance') {
        const hood = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        hood.scale.set(2.05, 0.85, 1.1);
        hood.position.set(0, 0.72, 1.75);

        const bumper = new THREE.Mesh(a.unitBox, a.tireMat);
        bumper.scale.set(2.12, 0.26, 0.18);
        bumper.position.set(0, 0.45, 2.32);

        const cab = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        cab.scale.set(2.05, 1.45, 1.0);
        cab.position.set(0, 1.05, 1.05);

        const windshield = new THREE.Mesh(a.unitBox, a.glassCurtainMat);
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

        v.add(hood, bumper, cab, windshield, medBox, stripe, siren);
        [-1.02, 1.02].forEach(wx => { addWheel(wx, 1.45, 0.4, 0.25); addWheel(wx, -1.55, 0.4, 0.25); });

    } else {
        const chassis = new THREE.Mesh(a.unitBox, a.tireMat);
        chassis.scale.set(2.3, 0.35, 6.6);
        chassis.position.set(0, 0.52, 0);

        const bumper = new THREE.Mesh(a.unitBox, a.rimSilverMat);
        bumper.scale.set(2.48, 0.32, 0.22);
        bumper.position.set(0, 0.55, 3.24);

        const cab = new THREE.Mesh(a.unitBox, a.fireRedMat);
        cab.scale.set(2.42, 1.75, 1.85);
        cab.position.set(0, 1.45, 2.25);

        const windshield = new THREE.Mesh(a.unitBox, a.glassCurtainMat);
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

        const cannon = new THREE.Mesh(a.cylGeo, a.rimSilverMat);
        cannon.rotation.x = Math.PI / 4;
        cannon.scale.set(0.12, 0.75, 0.12);
        cannon.position.set(0, 2.48, 1.65);

        [-0.82, 0.82].forEach(hx => {
            const hl = new THREE.Mesh(a.unitBox, a.headlightMat);
            hl.scale.set(0.36, 0.18, 0.08);
            hl.position.set(hx, 0.85, 3.18);
            v.add(hl);
        });

        v.add(chassis, bumper, cab, windshield, rearBody, siren, cannon);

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

function addCivicTree(group, x, z, isCypress, a) {
    const trunk = new THREE.Mesh(a.cylGeo, a.trunkMat);
    trunk.scale.set(0.24, 2.5, 0.24);
    trunk.position.set(x, 1.25, z);
    const crown = new THREE.Mesh(
        isCypress ? new THREE.ConeGeometry(1.0, 5.2, 8) : new THREE.DodecahedronGeometry(1.85, 0),
        isCypress ? a.cypressMat : a.oakMat
    );
    crown.position.set(x, isCypress ? 4.0 : 3.5, z);
    group.add(trunk, crown);
}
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
        // === 1. העירייה המרכזית (ללא חלונות שחורים + גינות, ספסלים ופנסי רחוב) ===
        const lawnL = new THREE.Mesh(a.unitPlane, a.grassMat);
        lawnL.scale.set(17, 17, 1); lawnL.rotation.x = -Math.PI / 2; lawnL.position.set(bx - 13, 0.08, bz + 15);
        const lawnR = lawnL.clone(); lawnR.position.set(bx + 13, 0.08, bz + 15);
        group.add(lawnL, lawnR);

        addBox(group, colliders, bx, 0.4, bz - 6, 31, 0.8, 16, a.plinthDarkMat, a, false);
        addBox(group, colliders, bx, 6.8, bz - 6, 28, 12.0, 13, a.civicConcreteMat, a, true);

        for (let fx = -11.5; fx <= 11.5; fx += 2.3) {
            addBox(group, colliders, bx + fx, 6.8, bz + 0.75, 0.45, 12.0, 0.65, a.trimIvoryMat, a, false);
        }
        [4.8, 8.8].forEach(ky => {
            addBox(group, colliders, bx, ky, bz + 0.65, 25.0, 0.28, 0.45, a.trimIvoryMat, a, false);
        });
        addBox(group, colliders, bx, 13.1, bz - 5.5, 30.8, 0.65, 15.4, a.trimIvoryMat, a, false);

        const councilRotunda = new THREE.Mesh(a.cylGeo, a.jerusalemStoneMat);
        councilRotunda.scale.set(5.2, 6.2, 5.2);
        councilRotunda.position.set(bx + 16.5, 3.8, bz + 2);
        const councilRoof = new THREE.Mesh(a.cylGeo, a.trimIvoryMat);
        councilRoof.scale.set(5.8, 0.55, 5.8);
        councilRoof.position.set(bx + 16.5, 7.1, bz + 2);
        group.add(councilRotunda, councilRoof);
        colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx + 16.5, 3.5, bz + 2), new THREE.Vector3(10.5, 7, 10.5)));

        [-4, 0, 4].forEach((dx, fIdx) => {
            const pole = new THREE.Mesh(a.cylGeo, a.rimSilverMat);
            pole.scale.set(0.08, 7.5, 0.08);
            pole.position.set(bx + dx, 3.8, bz + 9);
            const flag = new THREE.Mesh(a.unitBox, fIdx === 1 ? a.policeBlueMat : a.trimIvoryMat);
            flag.scale.set(1.6, 0.95, 0.06);
            flag.position.set(bx + dx + 0.8, 6.9, bz + 9);
            group.add(pole, flag);
        });

        addParkBenchAndLamp(group, bx - 10, bz + 14, 0, true, a);
        addParkBenchAndLamp(group, bx + 10, bz + 14, 0, true, a);
        [[-22, 12], [-22, 20], [22, 14], [22, 21]].forEach(([tx, tz], i) => addCivicTree(group, bx + tx, bz + tz, i % 2 === 0, a));

    } else if (role === 'courthouse') {
        // === 2. היכל בית המשפט הניאו-קלאסי (נקי ללא חלונות שחורים + גינה ותאורת רחוב) ===
        const courtLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
        courtLawn.scale.set(36, 13, 1);
        courtLawn.rotation.x = -Math.PI / 2;
        courtLawn.position.set(bx, 0.08, bz + 17);
        group.add(courtLawn);

        addBox(group, colliders, bx, 0.2, bz + 3.5, 28, 0.4, 7.0, a.plinthDarkMat, a, false);
        addBox(group, colliders, bx, 0.55, bz + 2.0, 26, 0.4, 5.5, a.warmSandstoneMat, a, false);
        addBox(group, colliders, bx, 0.9, bz + 0.5, 24, 0.4, 4.0, a.jerusalemStoneMat, a, false);

        addBox(group, colliders, bx, 5.6, bz - 6.5, 23, 9.2, 13, a.jerusalemStoneMat, a, true);
        addBox(group, colliders, bx - 16, 4.4, bz - 5.5, 8.5, 6.8, 11, a.warmSandstoneMat, a, true);
        addBox(group, colliders, bx + 16, 4.4, bz - 5.5, 8.5, 6.8, 11, a.warmSandstoneMat, a, true);

        addBox(group, colliders, bx, 10.45, bz - 6.5, 24.2, 0.5, 14.0, a.trimIvoryMat, a, false);
        addBox(group, colliders, bx - 16, 8.0, bz - 5.5, 9.2, 0.4, 11.6, a.trimIvoryMat, a, false);
        addBox(group, colliders, bx + 16, 8.0, bz - 5.5, 9.2, 0.4, 11.6, a.trimIvoryMat, a, false);

        const pediment = new THREE.Mesh(a.pedimentGeo, a.jerusalemStoneMat);
        pediment.scale.set(21.5, 2.5, 2.2);
        pediment.position.set(bx, 10.7, bz + 1.0);
        group.add(pediment);

        [-8.5, -5.1, -1.7, 1.7, 5.1, 8.5].forEach(ox => {
            addBox(group, colliders, bx + ox, 1.25, bz + 1.0, 1.1, 0.4, 1.1, a.trimIvoryMat, a, false);
            const col = new THREE.Mesh(a.cylGeo, a.trimIvoryMat);
            col.scale.set(0.46, 8.2, 0.46);
            col.position.set(bx + ox, 5.5, bz + 1.0);
            group.add(col);
            addBox(group, colliders, bx + ox, 9.8, bz + 1.0, 1.2, 0.4, 1.2, a.trimIvoryMat, a, false);
        });

        const drum = new THREE.Mesh(a.cylGeo, a.warmSandstoneMat);
        drum.scale.set(3.6, 2.2, 3.6);
        drum.position.set(bx, 11.8, bz - 6.5);
        const dome = new THREE.Mesh(a.domeGeo, a.copperDomeMat);
        dome.scale.set(3.5, 2.6, 3.5);
        dome.position.set(bx, 12.9, bz - 6.5);
        group.add(drum, dome);

        addParkBenchAndLamp(group, bx - 11, bz + 15, 0, true, a);
        addParkBenchAndLamp(group, bx + 11, bz + 15, 0, true, a);
        [[-22, 13], [-22, 20], [22, 13], [22, 20]].forEach(([tx, tz], i) => addCivicTree(group, bx + tx, bz + tz, i % 2 === 1, a));

    } else if (role === 'police') {
        // === 3. תחנת משטרה מוגדלת ומרשימה (28x16 מטר) + ניידות + מסוק משטרתי ===
        const lot = new THREE.Mesh(a.unitPlane, a.asphaltMat);
        lot.scale.set(28, 16, 1);
        lot.rotation.x = -Math.PI / 2;
        lot.position.set(bx - 7, 0.08, bz + 13);
        group.add(lot);

        addDetailedCivicBuilding(group, colliders, bx - 7, bz - 10, 28, 9.5, 16, a.civicConcreteMat, a.roofSlateMat, a);
        addBox(group, colliders, bx - 7, 10.45, bz - 10, 28.8, 0.5, 16.8, a.policeBlueMat, a, false);
        addBox(group, colliders, bx - 7, 2.6, bz - 1.5, 10.5, 4.6, 2.2, a.trimIvoryMat, a, true);

        const pad = new THREE.Mesh(a.unitPlane, a.helipadMat);
        pad.scale.set(10.5, 10.5, 1);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(bx - 7, 10.95, bz - 10);
        group.add(pad);
        addRealisticHelicopter(group, bx - 7, 10.97, bz - 10, 0.35, a.policeBlueMat, a.trimIvoryMat, a);

        [-16, -10, -4, 2].forEach(nx => {
            addRealisticVehicle(group, colliders, bx + nx, bz + 13, 0, 'police', a);
        });

        addDetailedCivicBuilding(group, colliders, bx + 18, bz - 8, 11, 6.2, 16, a.jerusalemStoneMat, a.roofSlateMat, a);
        addParkBenchAndLamp(group, bx + 16, bz + 13, 0, true, a);
        addCivicTree(group, bx - 23, bz + 13, false, a);
        addCivicTree(group, bx + 20, bz + 19, true, a);

    } else if (role === 'fire') {
        // === 4. תחנת כיבוי אש מוגדלת ומרשימה (29x16 מטר) + 4 כבאיות + מגדל אימונים + מסוק כיבוי ===
        const apron = new THREE.Mesh(a.unitPlane, a.asphaltMat);
        apron.scale.set(29, 16, 1);
        apron.rotation.x = -Math.PI / 2;
        apron.position.set(bx - 7, 0.08, bz + 11);
        group.add(apron);

        addDetailedCivicBuilding(group, colliders, bx - 7, bz - 10, 29, 8.8, 16, a.warmSandstoneMat, a.roofSlateMat, a);
        addBox(group, colliders, bx - 7, 9.75, bz - 10, 29.8, 0.5, 16.8, a.fireRedMat, a, false);
        [-17.5, -10.5, -3.5, 3.5].forEach(gxDoor => {
            addBox(group, colliders, bx + gxDoor, 2.6, bz - 1.85, 4.6, 4.8, 0.3, a.plinthDarkMat, a, false);
            addBox(group, colliders, bx + gxDoor, 5.15, bz - 1.8, 5.0, 0.25, 0.4, a.trimIvoryMat, a, false);
        });

        addDetailedCivicBuilding(group, colliders, bx - 24, bz - 12, 4.8, 15.5, 4.8, a.jerusalemStoneMat, a.fireRedMat, a);

        const pad = new THREE.Mesh(a.unitPlane, a.helipadMat);
        pad.scale.set(10.5, 10.5, 1);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(bx - 7, 10.22, bz - 10);
        group.add(pad);
        addRealisticHelicopter(group, bx - 7, 10.24, bz - 10, -0.4, a.fireRedMat, a.trimIvoryMat, a);

        addRealisticVehicle(group, colliders, bx - 17.5, bz + 10, 0, 'fireTruck', a);
        addRealisticVehicle(group, colliders, bx - 10.5, bz + 10, 0, 'ladderTruck', a);
        addRealisticVehicle(group, colliders, bx - 3.5,  bz + 10, 0, 'ladderTruck', a);
        addRealisticVehicle(group, colliders, bx + 3.5,  bz + 10, 0, 'fireTruck', a);

        addDetailedCivicBuilding(group, colliders, bx + 18, bz - 9, 11, 6.4, 17, a.jerusalemStoneMat, a.roofSlateMat, a);
        addParkBenchAndLamp(group, bx + 16, bz + 13, 0, true, a);
        addCivicTree(group, bx + 20, bz + 19, false, a);

    } else if (role === 'hospital') {
        // === 5. בית חולים מרכזי מוגדל ומרשים (30x16 מטר) + 4 אמבולנסים + מסוק פינוי רפואי ===
        const ambBay = new THREE.Mesh(a.unitPlane, a.asphaltMat);
        ambBay.scale.set(28, 15, 1);
        ambBay.rotation.x = -Math.PI / 2;
        ambBay.position.set(bx - 7, 0.08, bz + 13);
        group.add(ambBay);

        addDetailedCivicBuilding(group, colliders, bx - 7, bz - 11, 30, 13.5, 16, a.civicConcreteMat, a.roofSlateMat, a);
        addBox(group, colliders, bx - 7, 2.4, bz - 1.6, 14, 4.4, 3.4, a.trimIvoryMat, a, true);
        addBox(group, colliders, bx - 7, 4.75, bz - 1.6, 14.6, 0.38, 3.8, a.emsOrangeMat, a, false);

        // סמל רפואה אדום בולט על חזית בית החולים
        addBox(group, colliders, bx - 7, 10.6, bz - 2.75, 1.0, 3.2, 0.25, a.fireRedMat, a, false);
addBox(group, colliders, bx - 7, 10.6, bz - 2.75, 3.2, 1.0, 0.25, a.fireRedMat, a, false);
const pad = new THREE.Mesh(a.unitPlane, a.helipadMat);
pad.scale.set(10.5, 10.5, 1);
pad.rotation.x = -Math.PI / 2;
pad.position.set(bx - 7, 14.65, bz - 11);
group.add(pad);
addRealisticHelicopter(group, bx - 7, 14.67, bz - 11, 0.2, a.vehicleWhiteMat, a.fireRedMat, a);
[-16, -10, -4, 2].forEach(ax => {
addRealisticVehicle(group, colliders, bx + ax, bz + 13, 0, 'ambulance', a);
});
addDetailedCivicBuilding(group, colliders, bx + 18, bz - 8, 11, 6.4, 17, a.jerusalemStoneMat, a.roofSlateMat, a);
addParkBenchAndLamp(group, bx + 16, bz + 13, 0, true, a);
addCivicTree(group, bx - 23, bz + 14, true, a);
} else {
// === 6. שאר המשבצות: קמפוסים ובתי ספר עם גינות ירוקות, ספסלים ופנסי רחוב ===
const instSub = Math.abs(gx + gz * 2 + idx) % 2;
if (instSub === 0) {
const campusLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
campusLawn.scale.set(24, 24, 1);
campusLawn.rotation.x = -Math.PI / 2;
campusLawn.position.set(bx, 0.08, bz);
group.add(campusLawn);
addDetailedCivicBuilding(group, colliders, bx, bz - 17, 28, 7.6, 11, a.jerusalemStoneMat, a.roofTerracottaMat, a);
addDetailedCivicBuilding(group, colliders, bx - 17, bz + 4, 11, 6.6, 22, a.warmSandstoneMat, a.roofSlateMat, a);
addDetailedCivicBuilding(group, colliders, bx + 17, bz + 4, 11, 6.6, 22, a.jerusalemStoneMat, a.roofTerracottaMat, a);
addParkBenchAndLamp(group, bx - 6, bz - 7, 0, true, a);
addParkBenchAndLamp(group, bx + 6, bz - 7, 0, true, a);
addParkBenchAndLamp(group, bx - 6, bz + 8, Math.PI, true, a);
addParkBenchAndLamp(group, bx + 6, bz + 8, Math.PI, true, a);
addCivicTree(group, bx - 8, bz + 1, false, a);
addCivicTree(group, bx + 8, bz + 1, true, a);
} else {
const schoolLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
schoolLawn.scale.set(22, 16, 1);
schoolLawn.rotation.x = -Math.PI / 2;
schoolLawn.position.set(bx - 10, 0.08, bz + 12);
group.add(schoolLawn);
addDetailedCivicBuilding(group, colliders, bx - 12, bz - 12, 22, 6.6, 12, a.warmSandstoneMat, a.roofTerracottaMat, a);
addDetailedCivicBuilding(group, colliders, bx + 14, bz - 10, 14, 5.8, 16, a.jerusalemStoneMat, a.roofSlateMat, a);
addParkBenchAndLamp(group, bx - 14, bz + 7, 0, true, a);
addParkBenchAndLamp(group, bx - 5, bz + 16, Math.PI, true, a);
addParkBenchAndLamp(group, bx + 14, bz + 8, 0, true, a);
addCivicTree(group, bx + 8, bz + 14, false, a);
addCivicTree(group, bx + 17, bz + 14, true, a);
addCivicTree(group, bx + 12, bz + 20, false, a);
}
}
}