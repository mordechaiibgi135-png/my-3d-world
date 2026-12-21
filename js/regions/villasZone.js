import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createLawnTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#4d8b31';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 32) {
        ctx.fillStyle = (y / 32) % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(0, y, size, 32);
    }

    for (let i = 0; i < 1800; i++) {
        const x = (i * 137) % size;
        const y = (i * 251) % size;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(132, 204, 22, 0.25)' : 'rgba(20, 83, 45, 0.25)';
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createVillaWallTex(plasterHex, stoneHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = plasterHex;
    ctx.fillRect(0, 0, 256, 128);

    // חיפוי אבן בחלק התחתון של הקיר
    ctx.fillStyle = stoneHex;
    ctx.fillRect(0, 96, 256, 32);
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1.5;
    for (let y = 96; y < 128; y += 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }

    const drawWindow = (wx, wy, ww, wh) => {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.fillRect(wx + 2, wy + 2, ww * 0.45, wh - 4);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
        ctx.fillRect(wx, wy + wh * 0.5 - 1, ww, 2);
    };

    drawWindow(26, 26, 48, 44);
    drawWindow(182, 26, 48, 44);

    // דלת כניסה מעץ עם מסגרת אבן
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(104, 42, 48, 86);
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(108, 46, 40, 82);
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(141, 88, 2.5, 0, Math.PI * 2); ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createTileRoofTex(baseHex, darkHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    for (let y = 0; y < 128; y += 16) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + 13, 128, 3);
        for (let x = (y / 16) % 2 * 8; x < 128; x += 16) {
            ctx.fillRect(x, y, 2, 14);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createPoolWaterTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
        const cx = (i * 47) % 128;
        const cy = (i * 73) % 128;
        ctx.beginPath(); ctx.arc(cx, cy, 12 + (i % 4) * 5, 0, Math.PI * 2); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 10));
    const sphereGeo = markShared(new THREE.SphereGeometry(1, 8, 8));
    const pyramidRoofGeo = markShared(new THREE.ConeGeometry(0.76, 1, 4));

    const lawnMat = markShared(new THREE.MeshLambertMaterial({ map: createLawnTex() }));
    const poolMat = markShared(new THREE.MeshLambertMaterial({ map: createPoolWaterTex() }));

    const wallMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#fdfbf7', '#d6c7b2') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#fef3c7', '#c7b299') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#f1f5f9', '#94a3b8') })),
        markShared(new THREE.MeshLambertMaterial({ map: createVillaWallTex('#fce7f3', '#d6c7b2') }))
    ];

    const roofMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createTileRoofTex('#b91c1c', '#7f1d1d') })),
        markShared(new THREE.MeshLambertMaterial({ map: createTileRoofTex('#9a3412', '#5c1d09') })),
        markShared(new THREE.MeshLambertMaterial({ map: createTileRoofTex('#334155', '#1e293b') }))
    ];

    const stoneWallMat = markShared(new THREE.MeshLambertMaterial({ color: 0xe2d9c8 }));
    const darkStoneMat = markShared(new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
    const woodDeckMat = markShared(new THREE.MeshLambertMaterial({ color: 0xa47148 }));
    const darkWoodMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3317 }));
    const whiteTrimMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
    const hedgeMat = markShared(new THREE.MeshLambertMaterial({ color: 0x15803d, flatShading: true }));
    const foliageMat = markShared(new THREE.MeshLambertMaterial({ color: 0x22c55e, flatShading: true }));
    const glassRailMat = markShared(new THREE.MeshLambertMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55 }));

    cachedVillaAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, pyramidRoofGeo,
        lawnMat, poolMat, wallMats, roofMats,
        stoneWallMat, darkStoneMat, woodDeckMat, darkWoodMat, whiteTrimMat, hedgeMat, foliageMat, glassRailMat
    };
    return cachedVillaAssets;
}

function addBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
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

function addGardenTree(group, x, z, scale, a) {
    const trunk = new THREE.Mesh(a.cylGeo, a.darkWoodMat);
    trunk.scale.set(0.24 * scale, 2.4 * scale, 0.24 * scale);
    trunk.position.set(x, 1.2 * scale, z);
    const crown = new THREE.Mesh(a.sphereGeo, a.foliageMat);
    crown.scale.set(1.85 * scale, 1.65 * scale, 1.85 * scale);
    crown.position.set(x, 3.0 * scale, z);
    group.add(trunk, crown);
}

