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
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 1);

    for (let r = 0; r < 3; r++) {
        const wy = 42 + r * 64;
        for (let col = 0; col < 5; col++) {
            const wx = 16 + col * 46;
            ctx.fillStyle = winHex;
            ctx.fillRect(wx, wy, 32, 42);
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.fillRect(wx + 3, wy + 3, 10, 36);
        }
    }

    if (accentHex) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(0, 12, 256, 8);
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
    ctx.beginPath(); ctx.arc(64, 64, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(46, 38, 9, 52);
    ctx.fillRect(73, 38, 9, 52);
    ctx.fillRect(46, 59, 36, 9);
    return new THREE.CanvasTexture(c);
}

function getAssets() {
    if (cachedAssets) return cachedAssets;

    cachedAssets = {
        box: markShared(new THREE.BoxGeometry(1, 1, 1)),
        plane: markShared(new THREE.PlaneGeometry(1, 1)),
        cyl: markShared(new THREE.CylinderGeometry(1, 1, 1, 12)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.4)),

        grassMat: markShared(new THREE.MeshLambertMaterial({ color: 0x4b8b4f })),
        plazaMat: markShared(new THREE.MeshLambertMaterial({ color: 0xe2dcd2 })),
        pathMat: markShared(new THREE.MeshLambertMaterial({ color: 0xcbc4b8 })),
        waterMat: markShared(new THREE.MeshLambertMaterial({ color: 0x38bdf8 })),

        roofMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2c3e50 })),
        trimMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc })),
        glassMat: markShared(new THREE.MeshLambertMaterial({ color: 0x365573 })),
        helipadMat: markShared(new THREE.MeshLambertMaterial({ map: createHelipadTex() })),

        stoneMat: markShared(new THREE.MeshLambertMaterial({ map: createFacadeTex('#ebe4d6', '#365573') })),
        warmStoneMat: markShared(new THREE.MeshLambertMaterial({ map: createFacadeTex('#dfd3be', '#365573') })),
        hospMat: markShared(new THREE.MeshLambertMaterial({ map: createFacadeTex('#f8fafc', '#456888', '#dc2626') })),
        policeMat: markShared(new THREE.MeshLambertMaterial({ map: createFacadeTex('#e2e8f0', '#365573', '#1d4ed8') })),
        fireMat: markShared(new THREE.MeshLambertMaterial({ map: createFacadeTex('#e7dfd1', '#365573', '#b91c1c') })),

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

function addModernBuilding(group, colliders, x, z, w, h, d, mat, a) {
    addPart(group, a.box, mat, x, h * 0.5, z, w, h, d);
    addPart(group, a.box, a.trimMat, x, h + 0.25, z, w + 0.5, 0.5, d + 0.5);
    addPart(group, a.box, a.roofMat, x, h + 0.65, z, w - 1.4, 0.3, d - 1.4);
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.8) * 0.5, z),
        new THREE.Vector3(w, h + 0.8, d)
    ));
}

function addCleanVehicle(group, colliders, x, z, bodyMat, stripeMat, isTruck, a) {
    const h = isTruck ? 1.8 : 1.0, len = isTruck ? 5.6 : 4.2, w = isTruck ? 2.2 : 1.85;
    addPart(group, a.box, bodyMat, x, h * 0.5 + 0.3, z, w, h, len);
    addPart(group, a.box, stripeMat, x, h * 0.5 + 0.3, z, w + 0.06, 0.24, len + 0.04);
    addPart(group, a.box, a.glassMat, x, h + 0.15, z + len * 0.24, w * 0.85, 0.48, 1.1);
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.4) * 0.5, z),
        new THREE.Vector3(w + 0.2, h + 0.4, len + 0.2)
    ));
}

function getCivicType(gx, gz) {
    let minGx = gx, minGz = gz;
    while (minGx > -23 && MapData.getRegionAt(minGx - 1, gz) === 'civic') minGx--;
    while (minGz > -23 && MapData.getRegionAt(gx, minGz - 1) === 'civic') minGz--;
    return ((gx - minGx) + (gz - minGz) * 2) % 5;
}

export function buildCivicSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAssets();

    // סביבת קמפוס אחידה: מדשאות מטופחות + רחבת אבן בהירה במרכז + שבילי חיבור
    addPart(group, a.plane, a.grassMat, bx, 0.05, bz, 75, 1, 75).rotation.x = -Math.PI / 2;
    addPart(group, a.plane, a.plazaMat, bx, 0.07, bz, 54, 1, 56).rotation.x = -Math.PI / 2;
    addPart(group, a.plane, a.pathMat, bx, 0.08, bz + 26, 14, 1, 22).rotation.x = -Math.PI / 2;

    // 4 עצים מסודרים בפינות המדשאה ההיקפית
    [[-31, -28], [31, -28], [-31, 28], [31, 28]].forEach(([tx, tz]) => {
        addPart(group, a.trunkGeo, a.trunkMat, bx + tx, 1.0, bz + tz, 1, 1, 1);
        addPart(group, a.crownGeo, a.crownMat, bx + tx, 2.8, bz + tz, 1, 1, 1);
    });

    const role = getCivicType(gx, gz);

    if (role === 0) { // בית העירייה המודרני + בריכת נוי ודגלים
        addModernBuilding(group, colliders, bx, bz - 12, 34, 11.5, 15, a.stoneMat, a);
        addModernBuilding(group, colliders, bx - 14, bz - 4, 8, 8.5, 12, a.warmStoneMat, a);
        addModernBuilding(group, colliders, bx + 14, bz - 4, 8, 8.5, 12, a.warmStoneMat, a);
        // בריכת השתקפות אדריכלית במרכז הכיכר
        addPart(group, a.box, a.trimMat, bx, 0.25, bz + 10, 12, 0.4, 7);
        addPart(group, a.plane, a.waterMat, bx, 0.46, bz + 10, 11, 1, 6).rotation.x = -Math.PI / 2;
    } else if (role === 1) { // היכל המשפט (אכסדרת עמודים וקיר מסך זכוכית)
        addModernBuilding(group, colliders, bx, bz - 11, 36, 13.0, 16, a.stoneMat, a);
        addPart(group, a.box, a.glassMat, bx, 6.2, bz - 2.9, 18, 9.5, 0.3);
        [-11, -5.5, 0, 5.5, 11].forEach(ox => addPart(group, a.cyl, a.trimMat, bx + ox, 6.2, bz - 2.2, 0.55, 11.8, 0.55));
    } else if (role === 2) { // מרכז רפואי (בית חולים + מנחת על הגג + אמבולנסים)
        addModernBuilding(group, colliders, bx, bz - 11, 36, 14.0, 17, a.hospMat, a);
        addPart(group, a.box, a.redMat, bx, 10.5, bz - 2.4, 1.1, 3.4, 0.2);
        addPart(group, a.box, a.redMat, bx, 10.5, bz - 2.4, 3.4, 1.1, 0.2);
        const pad = addPart(group, a.plane, a.helipadMat, bx + 9, 14.82, bz - 11, 11, 1, 11);
        pad.rotation.x = -Math.PI / 2;
        [-6, 6].forEach(ox => addCleanVehicle(group, colliders, bx + ox, bz + 10, a.whiteMat, a.orangeMat, false, a));
    } else if (role === 3) { // קריית הביטחון והחירום (משטרה + כיבוי אש)
        addModernBuilding(group, colliders, bx - 10, bz - 11, 20, 9.5, 15, a.policeMat, a);
        addModernBuilding(group, colliders, bx + 11, bz - 11, 20, 9.5, 15, a.fireMat, a);
        addModernBuilding(group, colliders, bx + 18, bz - 12, 5.5, 15.5, 5.5, a.fireMat, a);
        addCleanVehicle(group, colliders, bx - 10, bz + 9, a.whiteMat, a.blueMat, false, a);
        addCleanVehicle(group, colliders, bx + 10, bz + 9, a.redMat, a.whiteMat, true, a);
    } else { // מוזיאון והיכל התרבות (מבנה פיסולי מודרני)
        addModernBuilding(group, colliders, bx - 4, bz - 10, 26, 9.0, 16, a.warmStoneMat, a);
        addModernBuilding(group, colliders, bx + 10, bz - 6, 16, 11.5, 14, a.glassMat, a);
    }
}
