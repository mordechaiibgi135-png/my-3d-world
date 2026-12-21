import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedDeclaredAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();
const _palmGroup = new THREE.Object3D();
const _frondGroup = new THREE.Object3D();
const _childDummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createBrightDeclaredSandTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f8f1da';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 12; i++) {
        const px = (i * 103) % size;
        const py = (i * 157) % size;
        const rad = 40 + (i % 4) * 16;
        const grad = ctx.createRadialGradient(px, py, 6, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(226, 212, 174, 0.26)' : 'rgba(255, 255, 250, 0.35)');
        grad.addColorStop(1, 'rgba(248, 241, 218, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    }

    for (let y = 0; y < size; y += 22) {
        ctx.beginPath();
        for (let x = 0; x <= size; x += 8) {
            const waveY = y + Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 2.5;
            if (x === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
        }
        ctx.strokeStyle = 'rgba(205, 190, 148, 0.18)';
        ctx.lineWidth = 2.0;
        ctx.stroke();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 5;
        if (t === 0) ctx.fillStyle = 'rgba(192, 176, 134, 0.42)';
        else if (t === 1) ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        else ctx.fillStyle = 'rgba(228, 216, 180, 0.35)';
        ctx.fillRect(x, y, 1.5, 1.5);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(1.5, 1.5);
    return mapTex;
}

function createBeachBuildingTex(accentHex, isShop = false) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#eef2f6';
    for (let y = 0; y < 128; y += 8) ctx.fillRect(0, y, 256, 1);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 104, 256, 24);

    const drawTexturedGlass = (wx, wy, ww, wh, showDisplay) => {
        ctx.fillStyle = '#475569';
        ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        ctx.fillStyle = '#254466';
        ctx.fillRect(wx, wy, ww, wh);

        if (showDisplay) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
            ctx.fillRect(wx + 6, wy + 17, ww - 12, 2);
            ctx.fillRect(wx + 6, wy + 37, ww - 12, 2);
        }
        ctx.fillStyle = '#475569';
        ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    };

    if (isShop) {
        drawTexturedGlass(22, 29, 125, 59, true);
        drawTexturedGlass(172, 29, 58, 99, false);
    } else {
        drawTexturedGlass(19, 31, 68, 49, false);
        drawTexturedGlass(169, 31, 68, 49, false);
        drawTexturedGlass(106, 31, 44, 97, false);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}
function createWoodDeckTex() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#b08968';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#7f5539';
    for (let y = 0; y < 64; y += 8) ctx.fillRect(0, y, 64, 1);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
}

function getDeclaredAssets() {
    if (cachedDeclaredAssets) return cachedDeclaredAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const sandMat = markShared(new THREE.MeshLambertMaterial({ map: createBrightDeclaredSandTexture() }));

    const deckMat = markShared(new THREE.MeshLambertMaterial({ map: createWoodDeckTex() }));
    const hqWallMat = markShared(new THREE.MeshLambertMaterial({ map: createBeachBuildingTex('#0284c7', false) }));
    const shopWallMat1 = markShared(new THREE.MeshLambertMaterial({ map: createBeachBuildingTex('#0d9488', true) }));
    const shopWallMat2 = markShared(new THREE.MeshLambertMaterial({ map: createBeachBuildingTex('#f59e0b', true) }));

    const woodDarkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5d4037 }));
    const woodLightMat = markShared(new THREE.MeshLambertMaterial({ color: 0xb08d6c }));
    const fenceWoodMat = markShared(new THREE.MeshLambertMaterial({ color: 0x8d6e63 }));
    const cabinWhiteMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
    const cabinBlueMat = markShared(new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
    const cabinTealMat = markShared(new THREE.MeshLambertMaterial({ color: 0x0d9488 }));
    const redMat = markShared(new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
    const yellowMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
    const lampGlowMat = markShared(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    const whiteTintMat = markShared(new THREE.MeshLambertMaterial({ color: 0xffffff }));
    const doubleTintMat = markShared(new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, flatShading: true }));

    const umbrellaGeo = markShared(new THREE.ConeGeometry(2.75, 0.95, 7, 1, true));
    const poleGeo = markShared(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 6));
    const lampGeo = markShared(new THREE.SphereGeometry(0.24, 6, 6));
    const buoyGeo = markShared(new THREE.TorusGeometry(0.6, 0.16, 6, 12));
    const floatGeo = markShared(new THREE.TorusGeometry(1.05, 0.36, 8, 14));
    const surfBoardGeo = markShared(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 8));
    const surfMats = [
        markShared(new THREE.MeshLambertMaterial({ color: 0x06b6d4 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0xf43f5e })),
        markShared(new THREE.MeshLambertMaterial({ color: 0xfacc15 }))
    ];

    const palmSegGeo = markShared(new THREE.CylinderGeometry(0.26, 0.38, 1.55, 6));
    const palmLeafMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32 }));
    const palmLeafLightMat = markShared(new THREE.MeshLambertMaterial({ color: 0x3d9140 }));

    cachedDeclaredAssets = {
        unitBox, unitPlane, sandMat, deckMat, hqWallMat, shopWallMat1, shopWallMat2,
        woodDarkMat, woodLightMat, fenceWoodMat, cabinWhiteMat, cabinBlueMat, cabinTealMat,
        redMat, yellowMat, lampGlowMat, whiteTintMat, doubleTintMat,
        umbrellaGeo, poleGeo, lampGeo, buoyGeo, floatGeo, surfBoardGeo, surfMats,
        palmSegGeo, palmLeafMat, palmLeafLightMat
    };
    return cachedDeclaredAssets;
}

function getDeclaredSeaAngle(gx, gz) {
    const isSea = (r) => r === 'sea' || r === 'seaport';
    for (let dist = 1; dist <= 3; dist++) {
        if (isSea(MapData.getRegionAt(gx, gz + dist))) return 0;
        if (isSea(MapData.getRegionAt(gx, gz - dist))) return Math.PI;
        if (isSea(MapData.getRegionAt(gx + dist, gz))) return Math.PI / 2;
        if (isSea(MapData.getRegionAt(gx - dist, gz))) return -Math.PI / 2;
    }
    return -Math.PI / 2;
}

function addInstancedDeclaredPalms(parent, palmList, a) {
    const count = palmList.length;
    if (count === 0) return;

    const plantersIM = new THREE.InstancedMesh(a.unitBox, a.deckMat, count);
    const trunksIM = new THREE.InstancedMesh(a.palmSegGeo, a.woodDarkMat, count * 6);
    const leafDarkIM = new THREE.InstancedMesh(a.unitBox, a.palmLeafMat, count * 10);
    const leafLightIM = new THREE.InstancedMesh(a.unitBox, a.palmLeafLightMat, count * 10);

    let tIdx = 0, ldIdx = 0, llIdx = 0;

    for (let p = 0; p < count; p++) {
        const pl = palmList[p];
        _dummy.position.set(pl.x, 0.17, pl.z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(2.5, 0.34, 2.5);
        _dummy.updateMatrix();
        plantersIM.setMatrixAt(p, _dummy.matrix);

        _palmGroup.position.set(pl.x, 0.25, pl.z);
        _palmGroup.scale.set(pl.scale, pl.scale, pl.scale);
        _palmGroup.rotation.set(0, pl.rotY, 0);
        _palmGroup.updateMatrix();
