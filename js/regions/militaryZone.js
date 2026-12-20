import * as THREE from 'three';
import { MapData } from '../mapData.js';

export const militaryAirStrips = new Map();
let cachedMilAssets = null;

function createOliveBuildingTex(baseColor, panelColor, winColor) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = panelColor;
    ctx.lineWidth = 2;
    for (let y = 0; y < 128; y += 32) ctx.strokeRect(2, y + 2, 124, 28);
    ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 128); ctx.stroke();

    ctx.fillStyle = winColor;
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
            ctx.fillRect(10 + col * 28, 10 + row * 32, 16, 10);
        }
    }
    ctx.fillStyle = '#1a2019';
    ctx.fillRect(52, 98, 24, 30);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createTentCanvasTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#4b5c37';
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = '#334024';
    ctx.lineWidth = 2;
    for (let y = 0; y < 128; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(128, y); ctx.stroke();
    }
    ctx.fillStyle = '#222b18';
    [20, 52, 84].forEach(y => ctx.fillRect(18, y, 16, 14));

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createCorrugatedOliveTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#4b5c37';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#334024';
    for (let x = 0; x < 128; x += 6) ctx.fillRect(x, 0, 2.5, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
}

function createConcretePadTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5c635a';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#484e46';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);
    ctx.strokeRect(65, 65, 62, 62);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}

function getMilAssets() {
    if (cachedMilAssets) return cachedMilAssets;

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const unitPlane = new THREE.PlaneGeometry(1, 1);

    const tentGeo = new THREE.CylinderGeometry(3.0, 3.6, 10.5, 10, 1, false, 0, Math.PI);
    tentGeo.rotateZ(Math.PI / 2);

    const bigTentGeo = new THREE.CylinderGeometry(5.2, 6.2, 20, 12, 1, false, 0, Math.PI);
    bigTentGeo.rotateZ(Math.PI / 2);

    const sandbagGeo = new THREE.SphereGeometry(0.55, 7, 5);
    sandbagGeo.scale(1.4, 0.55, 0.85);

    const bldgOliveMat = new THREE.MeshStandardMaterial({ map: createOliveBuildingTex('#4b5c37', '#334024', '#94a3b8'), roughness: 0.75 });
    const tentCanvasMat = new THREE.MeshStandardMaterial({ map: createTentCanvasTex(), roughness: 0.85, side: THREE.DoubleSide });
    const corrugatedMat = new THREE.MeshStandardMaterial({ map: createCorrugatedOliveTex(), roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide });
    const padMat = new THREE.MeshStandardMaterial({ map: createConcretePadTex(), roughness: 0.9 });

    const oliveSolidMat = new THREE.MeshStandardMaterial({ color: 0x4b5c37, roughness: 0.75 });
    const darkOliveMat = new THREE.MeshStandardMaterial({ color: 0x334024, roughness: 0.8 });
    const wallConcreteMat = new THREE.MeshStandardMaterial({ color: 0x6b7268, roughness: 0.85 });
    const sandbagMat = new THREE.MeshStandardMaterial({ color: 0xb59e72, roughness: 0.95 });
    const woodPostMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.85 });
    const woodTrimMat = new THREE.MeshStandardMaterial({ color: 0x4a3322, roughness: 0.9 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x262b30, metalness: 0.4, roughness: 0.45 });
    const dishMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, side: THREE.DoubleSide });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, metalness: 0.6, roughness: 0.2 });
    const tarmacMat = new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: 0.9 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const beaconRedMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });

    cachedMilAssets = {
        unitBox, unitPlane, tentGeo, bigTentGeo, sandbagGeo, bldgOliveMat, tentCanvasMat, corrugatedMat, padMat,
        oliveSolidMat, darkOliveMat, wallConcreteMat, sandbagMat, woodPostMat, woodTrimMat,
        darkSteelMat, dishMat, glassMat, tarmacMat, stripeMat, beaconRedMat
    };
    return cachedMilAssets;
}
function addBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addRealisticTent(group, x, z, isBig, a) {
    const tent = new THREE.Mesh(isBig ? a.bigTentGeo : a.tentGeo, a.tentCanvasMat);
    tent.position.set(x, 0.2, z);
    group.add(tent);

    const w = isBig ? 10.4 : 6.0;
    const h = isBig ? 5.2 : 3.0;
    const door = new THREE.Mesh(a.unitBox, a.darkOliveMat);
    door.scale.set(isBig ? 2.6 : 1.6, h * 0.65, 0.25);
    door.position.set(x, h * 0.32 + 0.2, z + (w * 0.48));
    group.add(door);

    [-1, 1].forEach(side => {
        const guy = new THREE.Mesh(a.unitBox, a.darkSteelMat);
        guy.scale.set(1.6, 0.06, 0.06);
        guy.position.set(x + side * (isBig ? 6.6 : 3.9), 0.9, z);
        guy.rotation.z = side * -0.7;
        group.add(guy);
    });
}

function addSandbagWall(group, x, z, rotY, count, a) {
    const g = new THREE.Group();
    g.position.set(x, 0.2, z);
    g.rotation.y = rotY;
    for (let row = 0; row < 3; row++) {
        for (let i = 0; i < count; i++) {
            const bag = new THREE.Mesh(a.sandbagGeo, a.sandbagMat);
            bag.position.set((i - count / 2) * 1.15 + (row % 2) * 0.4, row * 0.32, 0);
            g.add(bag);
        }
    }
    group.add(g);
}

function addConcreteGuardTower(group, colliders, x, z, a) {
    addBox(group, colliders, a.unitBox, x, 5.5, z, 3.8, 11, 3.8, a.wallConcreteMat);
    addBox(group, colliders, a.unitBox, x, 12.2, z, 5.2, 2.4, 5.2, a.darkOliveMat, false);
    addBox(group, colliders, a.unitBox, x, 13.7, z, 5.8, 0.6, 5.8, a.oliveSolidMat, false);
}

function addImprovisedWatchtower(group, colliders, x, z, a) {
    [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]].forEach(([ox, oz]) => {
        addBox(group, colliders, a.unitBox, x + ox, 4.4, z + oz, 0.34, 8.8, 0.34, a.woodPostMat, false);
    });
    const brace1 = new THREE.Mesh(a.unitBox, a.woodTrimMat);
    brace1.scale.set(4.6, 0.2, 0.2); brace1.position.set(x, 3.2, z + 1.8); brace1.rotation.z = 0.85;
    const brace2 = brace1.clone(); brace2.rotation.z = -0.85;
    group.add(brace1, brace2);

    addBox(group, colliders, a.unitBox, x, 6.2, z, 4.4, 0.35, 4.4, a.woodPostMat, true);
    addBox(group, colliders, a.unitBox, x, 7.1, z + 2.05, 4.3, 0.9, 0.18, a.woodTrimMat, false);
    addBox(group, colliders, a.unitBox, x, 7.1, z - 2.05, 4.3, 0.9, 0.18, a.woodTrimMat, false);
    addBox(group, colliders, a.unitBox, x + 2.05, 7.1, z, 0.18, 0.9, 4.3, a.woodTrimMat, false);
    addBox(group, colliders, a.unitBox, x - 2.05, 7.1, z, 0.18, 0.9, 4.3, a.woodTrimMat, false);

    addBox(group, colliders, a.unitBox, x - 0.5, 3.1, z - 2.1, 0.14, 6.2, 0.14, a.woodTrimMat, false);
    addBox(group, colliders, a.unitBox, x + 0.5, 3.1, z - 2.1, 0.14, 6.2, 0.14, a.woodTrimMat, false);
    for (let sy = 0.8; sy <= 5.6; sy += 0.8) {
        addBox(group, colliders, a.unitBox, x, sy, z - 2.1, 1.0, 0.1, 0.12, a.woodPostMat, false);
    }

    const roof = new THREE.Mesh(a.unitBox, a.corrugatedMat);
    roof.scale.set(5.2, 0.22, 5.2);
    roof.position.set(x, 8.9, z);
    roof.rotation.x = 0.15;
    group.add(roof);
}

function addRealisticTank(group, colliders, x, z, a) {
    const g = new THREE.Group();
    g.position.set(x, 0.1, z);
    const part = (w, h, d, mat, px, py, pz) => {
        const m = new THREE.Mesh(a.unitBox, mat);
        m.scale.set(w, h, d); m.position.set(px, py, pz);
        g.add(m);
    };
    part(3.2, 1.05, 5.6, a.oliveSolidMat, 0, 1.0, 0);
    const glacis = new THREE.Mesh(a.unitBox, a.darkOliveMat);
    glacis.scale.set(3.0, 0.65, 1.3); glacis.position.set(0, 1.15, 2.8); glacis.rotation.x = 0.42;
    g.add(glacis);

    part(0.75, 0.95, 6.2, a.darkSteelMat, 1.75, 0.55, 0);
    part(0.75, 0.95, 6.2, a.darkSteelMat, -1.75, 0.55, 0);
    part(0.2, 0.45, 6.0, a.oliveSolidMat, 2.1, 0.95, 0);
    part(0.2, 0.45, 6.0, a.oliveSolidMat, -2.1, 0.95, 0);

    part(2.2, 0.9, 2.7, a.darkOliveMat, 0, 1.95, -0.25);
    part(0.7, 0.28, 0.7, a.oliveSolidMat, -0.5, 2.52, -0.4);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 3.7, 8), a.darkSteelMat);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 2.0, 2.45);
    const fume = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.65, 8), a.oliveSolidMat);
    fume.rotation.x = Math.PI / 2; fume.position.set(0, 2.0, 2.3);
    g.add(barrel, fume);

    group.add(g);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, 1.25, z), new THREE.Vector3(4.3, 2.5, 6.2)));
}

export function buildMilitarySlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getMilAssets();

    const pad = new THREE.Mesh(a.unitPlane, a.padMat);
    pad.scale.set(65, 65, 1); pad.rotation.x = -Math.PI / 2; pad.position.set(bx, 0.06, bz);
    group.add(pad);

    const isMilN = MapData.getRegionAt(gx, gz + 1) === 'military';
    const isMilS = MapData.getRegionAt(gx, gz - 1) === 'military';
    const isMilE = MapData.getRegionAt(gx + 1, gz) === 'military';
    const isMilW = MapData.getRegionAt(gx - 1, gz) === 'military';

    if (!isMilN) addBox(group, colliders, a.unitBox, bx, 2.2, bz + 31.5, 64, 4.4, 1.4, a.wallConcreteMat);
    if (!isMilS) addBox(group, colliders, a.unitBox, bx, 2.2, bz - 31.5, 64, 4.4, 1.4, a.wallConcreteMat);
    if (!isMilE) addBox(group, colliders, a.unitBox, bx + 31.5, 2.2, bz, 1.4, 4.4, 64, a.wallConcreteMat);
    if (!isMilW) addBox(group, colliders, a.unitBox, bx - 31.5, 2.2, bz, 1.4, 4.4, 64, a.wallConcreteMat);

    if (!isMilN && !isMilE) addConcreteGuardTower(group, colliders, bx + 29, bz + 29, a);
    if (!isMilS && !isMilW) addConcreteGuardTower(group, colliders, bx - 29, bz - 29, a);
    if (!isMilN && !isMilW) addConcreteGuardTower(group, colliders, bx - 29, bz + 29, a);
    if (!isMilS && !isMilE) addConcreteGuardTower(group, colliders, bx + 29, bz - 29, a);

    const slotType = (Math.abs(gx * 3 + gz * 5) + idx) % 5;

    if (slotType === 0) {
        [-13, 13].forEach(tx => {
            [-18, -6, 6, 18].forEach(tz => addRealisticTent(group, bx + tx, bz + tz, false, a));
        });
    } else if (slotType === 1) {
        [-14, 14].forEach(tx => {
            [-14, 14].forEach(tz => addRealisticTent(group, bx + tx, bz + tz, true, a));
        });
    } else if (slotType === 2) {
        const strip = new THREE.Mesh(a.unitPlane, a.tarmacMat);
        strip.scale.set(22, 56, 1); strip.rotation.x = -Math.PI / 2; strip.position.set(bx - 13, 0.12, bz);
        group.add(strip);
        for (let sz = -20; sz <= 20; sz += 10) {
            const d = new THREE.Mesh(a.unitPlane, a.stripeMat);
            d.scale.set(0.6, 4.5, 1); d.rotation.x = -Math.PI / 2; d.position.set(bx - 13, 0.14, bz + sz);
            group.add(d);
        }

        addBox(group, colliders, a.unitBox, bx + 13, 8, bz - 13, 8, 16, 8, a.bldgOliveMat);
        addBox(group, colliders, a.unitBox, bx + 13, 17.5, bz - 13, 9.4, 3, 9.4, a.glassMat, false);
        addBox(group, colliders, a.unitBox, bx + 13, 19.3, bz - 13, 10, 0.6, 10, a.darkOliveMat, false);

        const helipad = new THREE.Mesh(a.unitPlane, a.tarmacMat);
        helipad.scale.set(16, 16, 1); helipad.rotation.x = -Math.PI / 2; helipad.position.set(bx + 13, 0.12, bz + 12);
        const hBarL = new THREE.Mesh(a.unitPlane, a.stripeMat);
        hBarL.scale.set(0.6, 6, 1); hBarL.rotation.x = -Math.PI / 2; hBarL.position.set(bx + 10.5, 0.14, bz + 12);
        const hBarR = hBarL.clone(); hBarR.position.set(bx + 15.5, 0.14, bz + 12);
        const hMid = new THREE.Mesh(a.unitPlane, a.stripeMat);
        hMid.scale.set(5, 0.6, 1); hMid.rotation.x = -Math.PI / 2; hMid.position.set(bx + 13, 0.14, bz + 12);
        group.add(helipad, hBarL, hBarR, hMid);
    } else if (slotType === 3) {
        addBox(group, colliders, a.unitBox, bx - 7, 4.5, bz, 18, 9, 16, a.bldgOliveMat);
        addBox(group, colliders, a.unitBox, bx - 7, 9.3, bz, 18.6, 0.6, 16.6, a.darkOliveMat, false);
        addBox(group, colliders, a.unitBox, bx - 12, 10.2, bz - 4, 4.2, 1.4, 3.6, a.darkSteelMat, false);

        const dish = new THREE.Mesh(new THREE.SphereGeometry(3.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), a.dishMat);
        dish.rotation.x = Math.PI * 0.75; dish.position.set(bx - 4, 11.8, bz + 2);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 15, 8), a.darkSteelMat);
        mast.position.set(bx + 12, 7.5, bz - 8);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 10, 10), a.dishMat);
        dome.position.set(bx + 12, 16, bz - 8);

        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 19, 6), a.darkSteelMat);
        ant.position.set(bx + 12, 9.5, bz + 9);
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), a.beaconRedMat);
        beacon.position.set(bx + 12, 19.3, bz + 9);
        group.add(dish, mast, dome, ant, beacon);
    } else {
        [-10, 0, 10].forEach(ox => {
            addRealisticTank(group, colliders, bx + ox, bz - 11, a);
            addRealisticTank(group, colliders, bx + ox, bz + 1, a);
        });
        addSandbagWall(group, bx, bz + 7.5, 0, 24, a);
        addImprovisedWatchtower(group, colliders, bx, bz + 16, a);
    }
}
