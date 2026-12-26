import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedForestAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createForestGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#173322';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(12, 28, 18, 0.55)' : 'rgba(32, 68, 46, 0.40)');
        grad.addColorStop(1, 'rgba(23, 51, 34, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(10, 22, 14, 0.75)';
        else if (t === 1) ctx.fillStyle = 'rgba(36, 76, 51, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(28, 60, 40, 0.65)';
        else ctx.fillStyle = 'rgba(16, 36, 24, 0.65)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function getForestAssets() {
    if (cachedForestAssets) return cachedForestAssets;

    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const mapTex = createForestGrassTexture();
    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: mapTex }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.18, 0.34, 3.0, 5));
    const tierGeo = markShared(new THREE.ConeGeometry(1.0, 1.0, 6));

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c4033 }));
    const crownMat = markShared(new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }));

    const pineShades = [0x264e36, 0x2f5e41, 0x386b4b];

    cachedForestAssets = { unitPlane, grassMat, trunkGeo, tierGeo, trunkMat, crownMat, pineShades };
    return cachedForestAssets;
}

function hash2D(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

export function buildForestSlot(group, wx, wz, bx, bz, gx, gz) {
    const assets = getForestAssets();
    const isSea = (r) => r === 'sea' || r === 'seaport';

    // בדיקת גבולות הים כדי שהיער "ינגוס" ויכסה את כל המשבצת עד שפת המים
    const seaWest  = isSea(MapData.getRegionAt(gx - 1, gz));
    const seaEast  = isSea(MapData.getRegionAt(gx + 1, gz));
    const seaNorth = isSea(MapData.getRegionAt(gx, gz - 1));
    const seaSouth = isSea(MapData.getRegionAt(gx, gz + 1));

    const bite = 4.5;
    const extL = seaWest  ? bite : 0;
    const extR = seaEast  ? bite : 0;
    const extT = seaNorth ? bite : 0;
    const extB = seaSouth ? bite : 0;

    const grass = new THREE.Mesh(assets.unitPlane, assets.grassMat);
    grass.scale.set(75 + extL + extR, 75 + extT + extB, 1);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(bx + (extR - extL) * 0.5, 0.055, bz + (extB - extT) * 0.5);
    group.add(grass);

    // גבולות פיזור העצים מתרחבים עד קצה המשבצת בצדדים שנושקים לים!
    const minX = seaWest  ? -36.5 : -29;
    const maxX = seaEast  ?  36.5 :  29;
    const minZ = seaNorth ? -36.5 : -29;
    const maxZ = seaSouth ?  36.5 :  29;

    const placed = [];
    const cellSeed = gx * 73.1 + gz * 151.7;

    const spanX = maxX - minX;
    const spanZ = maxZ - minZ;
    const stepsX = Math.round(spanX / 5.2);
    const stepsZ = Math.round(spanZ / 5.2);
    const cellX = spanX / stepsX;
    const cellZ = spanZ / stepsZ;

    let idx = 0;
    for (let ix = 0; ix < stepsX; ix++) {
        for (let iz = 0; iz < stepsZ; iz++) {
            idx++;
            const rSkip = hash2D(cellSeed + idx * 7.13);
            if (rSkip < 0.16) continue;

            const r1 = hash2D(cellSeed + idx * 13.37);
            const r2 = hash2D(cellSeed + idx * 29.71 + 5.1);
            const r3 = hash2D(cellSeed + idx * 47.19 + 9.3);
            const r4 = hash2D(cellSeed + idx * 61.13 + 2.7);

            const px = bx + minX + (ix + 0.5) * cellX + (r1 - 0.5) * (cellX * 0.78);
            const pz = bz + minZ + (iz + 0.5) * cellZ + (r2 - 0.5) * (cellZ * 0.78);
            const s = 0.52 + r3 * 0.38;
            const hScale = s * (0.85 + r4 * 0.45);

            placed.push({ x: px, z: pz, s, hScale, shadeIdx: idx % 3 });
        }
    }

    if (placed.length === 0) return;

    const trunks = new THREE.InstancedMesh(assets.trunkGeo, assets.trunkMat, placed.length);
    const crowns = new THREE.InstancedMesh(assets.tierGeo, assets.crownMat, placed.length * 3);

    for (let i = 0; i < placed.length; i++) {
        const t = placed[i];

        _dummy.rotation.set(0, t.x, 0);
        _dummy.position.set(t.x, 1.45 * t.hScale, t.z);
        _dummy.scale.set(t.s, t.hScale, t.s);
        _dummy.updateMatrix();
        trunks.setMatrixAt(i, _dummy.matrix);

        _tempColor.setHex(assets.pineShades[t.shadeIdx]);
        _dummy.rotation.set(0, t.z, 0);

        const cBase = i * 3;
        _dummy.position.set(t.x, 3.3 * t.hScale, t.z);
        _dummy.scale.set(2.2 * t.s, 2.6 * t.hScale, 2.2 * t.s);
        _dummy.updateMatrix();
        crowns.setMatrixAt(cBase, _dummy.matrix);
        crowns.setColorAt(cBase, _tempColor);

        _dummy.position.set(t.x, 4.9 * t.hScale, t.z);
        _dummy.scale.set(1.7 * t.s, 2.4 * t.hScale, 1.7 * t.s);
        _dummy.updateMatrix();
        crowns.setMatrixAt(cBase + 1, _dummy.matrix);
        crowns.setColorAt(cBase + 1, _tempColor);

        _dummy.position.set(t.x, 6.4 * t.hScale, t.z);
        _dummy.scale.set(1.15 * t.s, 2.1 * t.hScale, 1.15 * t.s);
        _dummy.updateMatrix();
        crowns.setMatrixAt(cBase + 2, _dummy.matrix);
        crowns.setColorAt(cBase + 2, _tempColor);
    }

    group.add(trunks, crowns);
}
