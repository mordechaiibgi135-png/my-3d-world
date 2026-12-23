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
