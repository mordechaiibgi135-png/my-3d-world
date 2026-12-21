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
