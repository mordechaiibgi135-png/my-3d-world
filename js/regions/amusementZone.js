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

    for (let i = 0; i < 1200; i++) {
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

    // חלון שירות מפורט עם מדפים ופרסים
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

    const plazaMat = markShared(new THREE.MeshLambertMaterial({ map: createRealisticPlazaTex() }));
    const circusTentMat = markShared(new THREE.MeshLambertMaterial({ map: createCarnivalFabricTex('#b91c1c', '#f5eedc') }));
    const boothAwningMat = markShared(new THREE.MeshLambertMaterial({ map: createCarnivalFabricTex('#1d4ed8', '#f8fafc') }));
    const shipWoodMat = markShared(new THREE.MeshLambertMaterial({ map: createShipWoodTex() }));
    const boothMat1 = markShared(new THREE.MeshLambertMaterial({ map: createBoothFrontTex('#b91c1c') }));
    const boothMat2 = markShared(new THREE.MeshLambertMaterial({ map: createBoothFrontTex('#1d4ed8') }));

    const steelMat = markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
    const darkSteelMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const brassMat = markShared(new THREE.MeshLambertMaterial({ color: 0xd4af37 }));
    const burgundyMat = markShared(new THREE.MeshLambertMaterial({ color: 0x991b1b }));
    const navyMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e3a8a }));
    const creamMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf5f0e6 }));
    const woodDeckMat = markShared(new THREE.MeshLambertMaterial({ color: 0x9c6f44 }));
    const foliageMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2d6a4f, flatShading: true }));
    const warmLampMat = markShared(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));

    const cartMats = [burgundyMat, navyMat, brassMat, creamMat];

    cachedAmuseAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, coneGeo,
        plazaMat, circusTentMat, boothAwningMat, shipWoodMat, boothMat1, boothMat2,
        steelMat, darkSteelMat, brassMat, burgundyMat, navyMat, creamMat, woodDeckMat, foliageMat, warmLampMat, cartMats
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

function addParkBorderFence(group, colliders, x, z, isEW, hasGate, a) {
    const sections = hasGate
        ? [{ off: -18, len: 22 }, { off: 18, len: 22 }]
        : [{ off: -15.5, len: 29 }, { off: 15.5, len: 29 }];

    sections.forEach(sec => {
        const sx = isEW ? x + sec.off : x;
        const sz = isEW ? z : z + sec.off;
        addParkBox(group, colliders, a.unitBox, sx, 0.45, sz, isEW ? sec.len : 0.65, 0.9, isEW ? 0.65 : sec.len, a.burgundyMat, true);
        addParkBox(group, colliders, a.unitBox, sx, 1.4, sz, isEW ? sec.len : 0.16, 1.0, isEW ? 0.16 : sec.len, a.darkSteelMat, false);

        [-sec.len * 0.5, sec.len * 0.5].forEach(po => {
            const px = isEW ? sx + po : sx;
            const pz = isEW ? sz : sz + po;
            addParkBox(group, colliders, a.unitBox, px, 1.15, pz, 1.0, 2.3, 1.0, a.creamMat, false);
        });
    });

    if (hasGate) {
        [-6.5, 6.5].forEach(go => {
            const gx = isEW ? x + go : x;
            const gz = isEW ? z : z + go;
            addParkBox(group, colliders, a.unitBox, gx, 2.5, gz, 1.3, 5.0, 1.3, a.burgundyMat, true);
        });
        addParkBox(group, colliders, a.unitBox, x, 4.9, z, isEW ? 14.2 : 1.0, 0.85, isEW ? 1.0 : 14.2, a.circusTentMat, false);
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

