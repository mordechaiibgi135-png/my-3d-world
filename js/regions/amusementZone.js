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

    for (let i = 0; i < 1000; i++) {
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

function createCabinTex(baseHex, stripeHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    // פס עיטור זהב
    ctx.fillStyle = stripeHex;
    ctx.fillRect(0, 82, 128, 12);

    // חלונות תצפית כהים עם השתקפות אלכסונית
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(14, 16, 42, 52);
    ctx.fillRect(72, 16, 42, 52);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(18, 20, 12, 44);
    ctx.fillRect(76, 20, 12, 44);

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

    // גאומטריית חבל קטיפה קשתי מוכנה מראש (בין 0 ל-4.5 מטר)
    const ropeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.05, 0),
        new THREE.Vector3(1.12, 0.82, 0),
        new THREE.Vector3(2.25, 0.72, 0),
        new THREE.Vector3(3.38, 0.82, 0),
        new THREE.Vector3(4.5, 1.05, 0)
    ]);
    const ropeGeo = markShared(new THREE.TubeGeometry(ropeCurve, 12, 0.085, 6, false));

    const plazaMat = markShared(new THREE.MeshLambertMaterial({ map: createRealisticPlazaTex() }));
    const circusTentMat = markShared(new THREE.MeshLambertMaterial({ map: createCarnivalFabricTex('#b91c1c', '#f5eedc') }));
    const boothAwningMat = markShared(new THREE.MeshLambertMaterial({ map: createCarnivalFabricTex('#1d4ed8', '#f8fafc') }));
    const shipWoodMat = markShared(new THREE.MeshLambertMaterial({ map: createShipWoodTex() }));
    const boothMat1 = markShared(new THREE.MeshLambertMaterial({ map: createBoothFrontTex('#b91c1c') }));
    const boothMat2 = markShared(new THREE.MeshLambertMaterial({ map: createBoothFrontTex('#1d4ed8') }));

    const cabinMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createCabinTex('#991b1b', '#d4af37') })),
        markShared(new THREE.MeshLambertMaterial({ map: createCabinTex('#1e3a8a', '#f8fafc') })),
        markShared(new THREE.MeshLambertMaterial({ map: createCabinTex('#0f766e', '#fde047') })),
        markShared(new THREE.MeshLambertMaterial({ map: createCabinTex('#6b21a8', '#f8fafc') }))
    ];

    const steelMat = markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
    const darkSteelMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const brassMat = markShared(new THREE.MeshLambertMaterial({ color: 0xd4af37 }));
    const burgundyMat = markShared(new THREE.MeshLambertMaterial({ color: 0x991b1b }));
    const velvetRedMat = markShared(new THREE.MeshLambertMaterial({ color: 0x881337 }));
    const navyMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e3a8a }));
    const creamMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf5f0e6 }));
    const woodDeckMat = markShared(new THREE.MeshLambertMaterial({ color: 0x9c6f44 }));
    const seatLeatherMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const foliageMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2d6a4f, flatShading: true }));
    const warmLampMat = markShared(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));

    const cartMats = [burgundyMat, navyMat, brassMat, creamMat];

    cachedAmuseAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, coneGeo, ropeGeo,
        plazaMat, circusTentMat, boothAwningMat, shipWoodMat, boothMat1, boothMat2, cabinMats,
        steelMat, darkSteelMat, brassMat, burgundyMat, velvetRedMat, navyMat, creamMat,
        woodDeckMat, seatLeatherMat, foliageMat, warmLampMat, cartMats
    };
    return cachedAmuseAssets;
}

