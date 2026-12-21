import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedVillaAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createVillaFacadeTex(wallHex, baseStoneHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = baseStoneHex;
    ctx.fillRect(0, 104, 128, 24);

    for (let row = 0; row < 2; row++) {
        const y = 14 + row * 46;
        for (let col = 0; col < 3; col++) {
            const x = 12 + col * 38;
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(x - 2, y - 2, 26, 28);
            ctx.fillStyle = '#1e3a5f';
            ctx.fillRect(x, y, 22, 24);
            ctx.fillStyle = '#2d5282';
            ctx.fillRect(x + 2, y + 2, 8, 20);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}

function createVillaLawnTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3f8f47';
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = '#357a3c';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);
    ctx.strokeRect(65, 65, 62, 62);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}

function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));
    const roofGeo = markShared(new THREE.ConeGeometry(0.75, 1, 4));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.2, 0.3, 2.4, 5));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(1.75));

    const lawnMat = markShared(new THREE.MeshLambertMaterial({ map: createVillaLawnTex() }));
    const plazaMat = markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
    const trimMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const whiteTrimMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
    const fenceMat = markShared(new THREE.MeshLambertMaterial({ color: 0xe2d9c8 }));
    const woodDeckMat = markShared(new THREE.MeshLambertMaterial({ color: 0x9c6f44 }));
    const poolWaterMat = markShared(new THREE.MeshLambertMaterial({ color: 0x0ea5e9 }));

    const wallMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#f8fafc', '#cbd5e1') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#fef3c7', '#d6c7b2') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#f1f5f9', '#94a3b8') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaFacadeTex('#fae8ff', '#cbd5e1') }))
    ];

    const roofMats = [
        markShared(new THREE.MeshLambertMaterial({ color: 0x991b1b })),
        markShared(new THREE.MeshLambertMaterial({ color: 0x9a3412 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0x1e3a8a })),
        markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }))
    ];

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const crownMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));

    cachedVillaAssets = {
        unitBox, unitPlane, cylGeo, roofGeo, trunkGeo, crownGeo,
        lawnMat, plazaMat, trimMat, whiteTrimMat, fenceMat, woodDeckMat, poolWaterMat,
        wallMats, roofMats, trunkMat, crownMat
    };
    return cachedVillaAssets;
}
function addBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addTree(group, x, z, a) {
    const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
    trunk.position.set(x, 1.2, z);
    const crown = new THREE.Mesh(a.crownGeo, a.crownMat);
    crown.position.set(x, 3.4, z);
    group.add(trunk, crown);
}

function addVillaStructure(group, colliders, x, z, w, h, d, wallMat, roofMat, isModern, a) {
    addBox(group, colliders, a.unitBox, x, h * 0.5, z, w, h, d, wallMat);
    if (isModern) {
        addBox(group, colliders, a.unitBox, x, h + 0.3, z, w + 0.8, 0.6, d + 0.8, a.trimMat, false);
    } else {
        const roof = new THREE.Mesh(a.roofGeo, roofMat);
        roof.scale.set(w * 1.12, h * 0.55, d * 1.12);
        roof.position.set(x, h + h * 0.275, z);
        roof.rotation.y = Math.PI / 4;
        group.add(roof);
    }
}

export function buildVillasSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    const slotType = (Math.abs(gx * 3 + gz * 5) + idx) % 5;

    const base = new THREE.Mesh(a.unitPlane, a.lawnMat);
    base.scale.set(64, 64, 1);
    base.rotation.x = -Math.PI / 2;
    base.position.set(bx, 0.06, bz);
    group.add(base);

    // חומת שכונה נמוכה ואלגנטית רק בגבולות החיצוניים של אזור הווילות
    if (MapData.getRegionAt(gx, gz + 1) !== 'villas') addBox(group, colliders, a.unitBox, bx, 0.9, bz + 31.5, 64, 1.8, 0.9, a.fenceMat);
    if (MapData.getRegionAt(gx, gz - 1) !== 'villas') addBox(group, colliders, a.unitBox, bx, 0.9, bz - 31.5, 64, 1.8, 0.9, a.fenceMat);
    if (MapData.getRegionAt(gx + 1, gz) !== 'villas') addBox(group, colliders, a.unitBox, bx + 31.5, 0.9, bz, 0.9, 1.8, 64, a.fenceMat);
    if (MapData.getRegionAt(gx - 1, gz) !== 'villas') addBox(group, colliders, a.unitBox, bx - 31.5, 0.9, bz, 0.9, 1.8, 64, a.fenceMat);

    if (slotType === 0) {
        // 1. 4 וילות קלאסיות מרווחות + שבילי אבן
        const pathH = new THREE.Mesh(a.unitPlane, a.plazaMat);
        pathH.scale.set(56, 4.5, 1); pathH.rotation.x = -Math.PI / 2; pathH.position.set(bx, 0.09, bz);
        const pathV = new THREE.Mesh(a.unitPlane, a.plazaMat);
        pathV.scale.set(4.5, 56, 1); pathV.rotation.x = -Math.PI / 2; pathV.position.set(bx, 0.09, bz);
        group.add(pathH, pathV);

        [[-15.5, -15.5], [15.5, -15.5], [-15.5, 15.5], [15.5, 15.5]].forEach(([ox, oz], sIdx) => {
            const wMat = a.wallMats[(idx + sIdx) % 4];
            const rMat = a.roofMats[(idx + sIdx) % 4];
            addVillaStructure(group, colliders, bx + ox, bz + oz, 15, 5.4, 12.5, wMat, rMat, false, a);
        });
        [[-25, -5], [25, 5], [-5, 25], [5, -25]].forEach(([tx, tz]) => addTree(group, bx + tx, bz + tz, a));

    } else if (slotType === 1) {
        // 2. 2 אחוזות יוקרה דו-קומתיות מדורגות + בריכת שחייה מרכזית
        [-16, 16].forEach((ox, sIdx) => {
            const wMat = a.wallMats[(idx + sIdx) % 4];
            const rMat = a.roofMats[(idx + sIdx) % 4];
            addVillaStructure(group, colliders, bx + ox, bz - 14, 18, 5.2, 13, wMat, rMat, true, a);
            addVillaStructure(group, colliders, bx + ox, bz - 14, 12.5, 8.8, 9.5, wMat, rMat, false, a);
        });

        addBox(group, [], a.unitBox, bx, 0.14, bz + 12, 28, 0.16, 16, a.woodDeckMat, false);
        addBox(group, [], a.unitBox, bx, 0.24, bz + 12, 21, 0.16, 10.5, a.whiteTrimMat, false);
        addBox(group, [], a.unitBox, bx, 0.28, bz + 12, 19.5, 0.12, 9.0, a.poolWaterMat, false);
        [[-22, 12], [22, 12], [0, 24]].forEach(([tx, tz]) => addTree(group, bx + tx, bz + tz, a));
    } else if (slotType === 2) {
        // 3. שכונת וילות מודרניות (קווים נקיים וקרניז גג בולט)
        [[-15.5, -15.5], [15.5, -15.5], [-15.5, 15.5], [15.5, 15.5]].forEach(([ox, oz], sIdx) => {
            const wMat = a.wallMats[(idx + sIdx) % 4];
            addVillaStructure(group, colliders, bx + ox, bz + oz, 15.5, 5.0, 12.5, wMat, null, true, a);
            addVillaStructure(group, colliders, bx + ox - 2, bz + oz, 9.5, 8.2, 8.5, a.whiteTrimMat, null, true, a);
        });
        [[0, -16], [0, 16], [-16, 0], [16, 0]].forEach(([tx, tz]) => addTree(group, bx + tx, bz + tz, a));

    } else if (slotType === 3) {
        // 4. כיכר קהילתית מרוצפת עם מזרקה + 2 וילות אחוריות
        const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
        plaza.scale.set(28, 24, 1); plaza.rotation.x = -Math.PI / 2; plaza.position.set(bx, 0.09, bz + 13);
        const rim = new THREE.Mesh(a.cylGeo, a.whiteTrimMat);
        rim.scale.set(5.5, 0.85, 5.5); rim.position.set(bx, 0.42, bz + 13);
        const water = new THREE.Mesh(a.cylGeo, a.poolWaterMat);
        water.scale.set(4.8, 0.9, 4.8); water.position.set(bx, 0.45, bz + 13);
        const center = new THREE.Mesh(a.cylGeo, a.trimMat);
        center.scale.set(0.9, 2.2, 0.9); center.position.set(bx, 1.1, bz + 13);
        group.add(plaza, rim, water, center);

        [-15.5, 15.5].forEach((ox, sIdx) => {
            const wMat = a.wallMats[(idx + sIdx) % 4];
            const rMat = a.roofMats[(idx + sIdx + 1) % 4];
            addVillaStructure(group, colliders, bx + ox, bz - 14, 16.5, 5.6, 13, wMat, rMat, false, a);
        });
        [[-21, 13], [21, 13], [-24, -4], [24, -4]].forEach(([tx, tz]) => addTree(group, bx + tx, bz + tz, a));

    } else {
        // 5. וילה מרכזית רחבה + 2 וילות צדדיות
        addVillaStructure(group, colliders, bx, bz - 14, 25, 5.8, 13.5, a.wallMats[idx % 4], a.roofMats[idx % 4], false, a);
        addVillaStructure(group, colliders, bx - 15.5, bz + 14.5, 14.5, 5.0, 11.5, a.wallMats[(idx + 1) % 4], a.roofMats[(idx + 2) % 4], false, a);
        addVillaStructure(group, colliders, bx + 15.5, bz + 14.5, 14.5, 5.0, 11.5, a.wallMats[(idx + 2) % 4], a.roofMats[(idx + 3) % 4], false, a);
        [[-22, -14], [22, -14], [0, 14.5]].forEach(([tx, tz]) => addTree(group, bx + tx, bz + tz, a));
    }
}
