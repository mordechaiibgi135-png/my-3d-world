import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedAssets = null;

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

function createFacadeTex(wallHex, winHex, accentHex = null) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 128, 128);

    // חלונות נקיים עם השתקפות עדינה
    for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 5; col++) {
            const wx = 10 + col * 23, wy = 24 + r * 30;
            ctx.fillStyle = winHex;
            ctx.fillRect(wx, wy, 15, 20);
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.fillRect(wx + 2, wy + 2, 5, 16);
        }
    }
    if (accentHex) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(0, 8, 128, 6);
    }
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
    ctx.beginPath(); ctx.arc(64, 64, 48, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(44, 36, 10, 56);
    ctx.fillRect(74, 36, 10, 56);
    ctx.fillRect(44, 59, 40, 10);
    return new THREE.CanvasTexture(c);
}

function getAssets() {
    if (cachedAssets) return cachedAssets;

    cachedAssets = {
        box: markShared(new THREE.BoxGeometry(1, 1, 1)),
        plane: markShared(new THREE.PlaneGeometry(1, 1)),
        cyl: markShared(new THREE.CylinderGeometry(1, 1, 1, 12)),
        dome: markShared(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.4)),

        plazaMat: markShared(new THREE.MeshLambertMaterial({ color: 0xb8bec6 })),
        walkMat: markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 })),
        asphaltMat: markShared(new THREE.MeshLambertMaterial({ color: 0x334155 })),
        roofMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2c3e50 })),
        trimMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf1f5f9 })),
        glassMat: markShared(new THREE.MeshLambertMaterial({ color: 0x3b5978 })),
        goldMat: markShared(new THREE.MeshLambertMaterial({ color: 0xd4a038 })),
        helipadMat: markShared(new THREE.MeshLambertMaterial({ map: createHelipadTex() })),

        stoneMat: markShared(new THREE.MeshLambertMaterial({ map: createFacadeTex('#e6dec8', '#425d78') })),
        glassBldgMat: markShared(new THREE.MeshLambertMaterial({ map: createFacadeTex('#cfd8e3', '#2c4a66', '#1e40af') })),
        hospMat: markShared(new THREE.MeshLambertMaterial({ map: createFacadeTex('#f1f5f9', '#4a6b88', '#dc2626') })),
        policeMat: markShared(new THREE.MeshLambertMaterial({ map: createFacadeTex('#e2e8f0', '#3b5773', '#1d4ed8') })),
        fireMat: markShared(new THREE.MeshLambertMaterial({ map: createFacadeTex('#e5dccb', '#3b5773', '#b91c1c') })),

        whiteMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc })),
        blueMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1d4ed8 })),
        redMat: markShared(new THREE.MeshLambertMaterial({ color: 0xb91c1c })),
        orangeMat: markShared(new THREE.MeshLambertMaterial({ color: 0xd97706 })),
        darkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b })),
        trunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        crownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedAssets;
}

function addBuilding(group, colliders, x, z, w, h, d, mat, a) {
    addPart(group, a.box, mat, x, h * 0.5, z, w, h, d);
    addPart(group, a.box, a.trimMat, x, h + 0.25, z, w + 0.5, 0.5, d + 0.5);
    addPart(group, a.box, a.roofMat, x, h + 0.6, z, w - 1.2, 0.25, d - 1.2);
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.7) * 0.5, z),
        new THREE.Vector3(w, h + 0.7, d)
    ));
}

function addVehicle(group, x, z, colorMat, stripeMat, isTruck, a) {
    const h = isTruck ? 1.8 : 1.0, len = isTruck ? 5.6 : 4.2, w = isTruck ? 2.3 : 1.9;
    addPart(group, a.box, colorMat, x, h * 0.5 + 0.35, z, w, h, len);
    addPart(group, a.box, stripeMat, x, h * 0.5 + 0.35, z, w + 0.06, 0.28, len + 0.04);
    addPart(group, a.box, a.glassMat, x, h + 0.2, z + len * 0.22, w * 0.85, 0.5, 1.1);
}

function addHeli(group, x, z, bodyMat, a) {
    addPart(group, a.box, bodyMat, x, 1.05, z, 1.4, 1.1, 3.2);
    addPart(group, a.box, a.glassMat, x, 1.05, z + 1.1, 1.25, 0.85, 1.2);
    addPart(group, a.box, bodyMat, x, 1.25, z - 2.4, 0.35, 0.35, 2.2);
    addPart(group, a.box, a.darkMat, x, 1.75, z, 5.6, 0.06, 0.22);
    addPart(group, a.box, a.darkMat, x, 1.75, z, 0.22, 0.06, 5.6);
}

function getCivicType(gx, gz) {
    let minGx = gx, minGz = gz;
    while (minGx > -23 && MapData.getRegionAt(minGx - 1, gz) === 'civic') minGx--;
    while (minGz > -23 && MapData.getRegionAt(gx, minGz - 1) === 'civic') minGz--;
    return ((gx - minGx) + (gz - minGz) * 2) % 6;
}

export function buildCivicSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAssets();

    // סביבה אחידה לכל המתחם: רחבת אבן + טיילת קדמית + עצים בפינות
    const plaza = addPart(group, a.plane, a.plazaMat, bx, 0.06, bz, 75, 1, 75);
    plaza.rotation.x = -Math.PI / 2;
    const walk = addPart(group, a.plane, a.walkMat, bx, 0.08, bz + 16, 75, 1, 18);
    walk.rotation.x = -Math.PI / 2;

    [[-27, 25], [27, 25]].forEach(([tx, tz]) => {
        addPart(group, a.trunkGeo, a.trunkMat, bx + tx, 1.0, bz + tz, 1, 1, 1);
        addPart(group, a.crownGeo, a.crownMat, bx + tx, 2.8, bz + tz, 1, 1, 1);
    });

    const role = getCivicType(gx, gz);

    if (role === 0) { // בית העירייה
        addBuilding(group, colliders, bx, bz - 11, 32, 10.5, 16, a.stoneMat, a);
        [-10, -5, 0, 5, 10].forEach(ox => addPart(group, a.cyl, a.trimMat, bx + ox, 5.2, bz - 2.2, 0.45, 9.6, 0.45));
        addPart(group, a.cyl, a.trimMat, bx, 12.0, bz - 11, 3.6, 2.2, 3.6);
        const dome = addPart(group, a.dome, a.goldMat, bx, 13.1, bz - 11, 3.5, 2.8, 3.5);
        dome.position.y = 13.1;
    } else if (role === 1) { // בית המשפט
        addBuilding(group, colliders, bx, bz - 11, 34, 12.5, 16, a.glassBldgMat, a);
        addBuilding(group, colliders, bx, bz - 9, 14, 15.0, 12, a.stoneMat, a);
    } else if (role === 2) { // בית חולים
        addBuilding(group, colliders, bx - 7, bz - 11, 28, 13.5, 16, a.hospMat, a);
        addPart(group, a.box, a.redMat, bx - 7, 10.5, bz - 2.9, 1.0, 3.2, 0.15);
        addPart(group, a.box, a.redMat, bx - 7, 10.5, bz - 2.9, 3.2, 1.0, 0.15);
        const pad = addPart(group, a.plane, a.helipadMat, bx + 18, 0.1, bz + 8, 13, 1, 13);
        pad.rotation.x = -Math.PI / 2;
        addHeli(group, bx + 18, bz + 8, a.whiteMat, a);
        [-14, -7, 0].forEach(ox => addVehicle(group, bx + ox, bz + 11, a.whiteMat, a.orangeMat, false, a));
    } else if (role === 3) { // תחנת משטרה
        addBuilding(group, colliders, bx - 7, bz - 11, 28, 9.0, 16, a.policeMat, a);
        const pad = addPart(group, a.plane, a.helipadMat, bx + 18, 0.1, bz + 8, 13, 1, 13);
        pad.rotation.x = -Math.PI / 2;
        addHeli(group, bx + 18, bz + 8, a.blueMat, a);
        [-14, -7, 0].forEach(ox => addVehicle(group, bx + ox, bz + 11, a.whiteMat, a.blueMat, false, a));
    } else if (role === 4) { // תחנת כיבוי אש
        addBuilding(group, colliders, bx - 5, bz - 11, 28, 9.0, 16, a.fireMat, a);
        addBuilding(group, colliders, bx + 15, bz - 11, 6, 15.5, 6, a.fireMat, a);
        [-13, -5, 3].forEach(ox => addVehicle(group, bx + ox, bz + 11, a.redMat, a.whiteMat, true, a));
    } else { // מרכז תרבות / ספרייה ציבורית
        addBuilding(group, colliders, bx - 11, bz - 10, 18, 8.2, 16, a.stoneMat, a);
        addBuilding(group, colliders, bx + 11, bz - 10, 18, 7.2, 16, a.glassBldgMat, a);
    }
}
