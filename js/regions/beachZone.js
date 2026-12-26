import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedBeachAssets = null;
const _dummy = new THREE.Object3D();
const _palmGroup = new THREE.Object3D();
const _frondGroup = new THREE.Object3D();
const _childDummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createRichSandTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#e7c66b';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 12; i++) {
        const px = (i * 103) % size;
        const py = (i * 157) % size;
        const rad = 40 + (i % 4) * 16;
        const grad = ctx.createRadialGradient(px, py, 6, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(196, 154, 62, 0.24)' : 'rgba(255, 238, 174, 0.26)');
        grad.addColorStop(1, 'rgba(231, 198, 107, 0)');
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
        ctx.strokeStyle = 'rgba(182, 140, 52, 0.14)';
        ctx.lineWidth = 2.0;
        ctx.stroke();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 5;
        if (t === 0) ctx.fillStyle = 'rgba(156, 118, 44, 0.42)';
        else if (t === 1) ctx.fillStyle = 'rgba(255, 248, 224, 0.6)';
        else ctx.fillStyle = 'rgba(210, 172, 78, 0.35)';
        ctx.fillRect(x, y, 1.5, 1.5);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(1.5, 1.5);
    return mapTex;
}

function getBeachAssets() {
    if (cachedBeachAssets) return cachedBeachAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const mapTex = createRichSandTexture();
    const sandMat = markShared(new THREE.MeshLambertMaterial({ map: mapTex }));

    const palmSegGeo = markShared(new THREE.CylinderGeometry(0.28, 0.42, 1.65, 7));
    const coconutGeo = markShared(new THREE.SphereGeometry(0.28, 6, 6));
    const palmTrunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x6d4c33, flatShading: true }));
    const palmLeafMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32 }));
    const palmLeafLightMat = markShared(new THREE.MeshLambertMaterial({ color: 0x3d9140 }));
    const coconutMat = markShared(new THREE.MeshLambertMaterial({ color: 0x4e342e }));

    cachedBeachAssets = {
        unitBox, unitPlane, sandMat,
        palmSegGeo, coconutGeo, palmTrunkMat, palmLeafMat, palmLeafLightMat, coconutMat
    };
    return cachedBeachAssets;
}

function beachHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

export function buildBeachSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getBeachAssets();
    const seed = gx * 41.7 + gz * 89.3 + idx * 17.1;

    const isSea = (r) => r === 'sea' || r === 'seaport';
    const seaWest  = isSea(MapData.getRegionAt(gx - 1, gz));
    const seaEast  = isSea(MapData.getRegionAt(gx + 1, gz));
    const seaNorth = isSea(MapData.getRegionAt(gx, gz - 1));
    const seaSouth = isSea(MapData.getRegionAt(gx, gz + 1));

    const bite = 4.5;
    const extL = seaWest  ? bite : 0;
    const extR = seaEast  ? bite : 0;
    const extT = seaNorth ? bite : 0;
    const extB = seaSouth ? bite : 0;

    const sand = new THREE.Mesh(a.unitPlane, a.sandMat);
    sand.scale.set(75 + extL + extR, 75 + extT + extB, 1);
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(bx + (extR - extL) * 0.5, 0.06, bz + (extB - extT) * 0.5);
    group.add(sand);

    const targetPalms = 4 + Math.floor(beachHash(seed + 5.5) * 3);
    const palms = [];
    for (let attempt = 0; attempt < 40 && palms.length < targetPalms; attempt++) {
        const px = bx + (beachHash(seed + attempt * 23.1 + 3) - 0.5) * 50;
        const pz = bz + (beachHash(seed + attempt * 37.9 + 7) - 0.5) * 50;
        const scale = 0.48 + beachHash(seed + attempt * 11.3) * 0.24;
        const treeRadius = 4.6 * scale;

        let touchesPalm = false;
        for (let j = 0; j < palms.length; j++) {
            const dx = px - palms[j].x;
            const dz = pz - palms[j].z;
            const minD = palms[j].r + treeRadius + 1.4;
            if (dx * dx + dz * dz < minD * minD) { touchesPalm = true; break; }
        }
        if (!touchesPalm) {
            palms.push({ x: px, z: pz, r: treeRadius, rotY: beachHash(seed + attempt * 2.1) * 6.28 });
        }
    }

    if (palms.length === 0) return;

    const count = palms.length;
    const trunksIM = new THREE.InstancedMesh(a.palmSegGeo, a.palmTrunkMat, count * 6);
    const nutsIM = new THREE.InstancedMesh(a.coconutGeo, a.coconutMat, count * 4);
    const leafDarkIM = new THREE.InstancedMesh(a.unitBox, a.palmLeafMat, count * 12);
    const leafLightIM = new THREE.InstancedMesh(a.unitBox, a.palmLeafLightMat, count * 12);

    let tIdx = 0, nIdx = 0, ldIdx = 0, llIdx = 0;
    const nutOffsets = [[0.28, -0.22, 0.2], [-0.25, -0.26, -0.2], [0.1, -0.18, -0.28], [-0.15, -0.24, 0.22]];

    for (let p = 0; p < count; p++) {
        const pl = palms[p];
        _palmGroup.position.set(pl.x, 0, pl.z);
        _palmGroup.scale.set(pl.r / 4.6, pl.r / 4.6, pl.r / 4.6);
        _palmGroup.rotation.set(0, pl.rotY, 0);
        _palmGroup.updateMatrix();

        let curY = 0, curX = 0;
        for (let i = 0; i < 6; i++) {
            const s = 1 - i * 0.05;
            const tilt = (i + 1) * 0.045;
            curX += Math.sin(tilt) * 1.45;
            curY += Math.cos(tilt) * 1.45;
            _childDummy.position.set(curX, curY - 0.7, 0);
            _childDummy.rotation.set(0, 0, -tilt);
            _childDummy.scale.set(s, 1, s);
            _childDummy.updateMatrix();
            _dummy.matrix.multiplyMatrices(_palmGroup.matrix, _childDummy.matrix);
            trunksIM.setMatrixAt(tIdx++, _dummy.matrix);
        }

        for (let c = 0; c < 4; c++) {
            const [cx, cy, cz] = nutOffsets[c];
            _childDummy.position.set(curX + cx, curY + cy, cz);
            _childDummy.rotation.set(0, 0, 0);
            _childDummy.scale.set(1, 1, 1);
            _childDummy.updateMatrix();
            _dummy.matrix.multiplyMatrices(_palmGroup.matrix, _childDummy.matrix);
            nutsIM.setMatrixAt(nIdx++, _dummy.matrix);
        }

        for (let f = 0; f < 12; f++) {
            const isUpper = f < 6;
            const ang = ((f % 6) / 6) * Math.PI * 2 + (isUpper ? 0.5 : 0);
            _frondGroup.position.set(curX, curY + (isUpper ? 0.22 : 0.05), 0);
            _frondGroup.rotation.set(0, ang, 0);
            _frondGroup.scale.set(1, 1, 1);
            _frondGroup.updateMatrix();
            _frondGroup.matrix.premultiply(_palmGroup.matrix);

            _childDummy.position.set(0, isUpper ? 0.45 : 0.22, 1.2);
            _childDummy.rotation.set(isUpper ? -0.35 : -0.15, 0, 0);
            _childDummy.scale.set(0.95, 0.07, 2.5);
            _childDummy.updateMatrix();
            _dummy.matrix.multiplyMatrices(_frondGroup.matrix, _childDummy.matrix);
            if (isUpper) leafLightIM.setMatrixAt(llIdx++, _dummy.matrix);
            else leafDarkIM.setMatrixAt(ldIdx++, _dummy.matrix);

            _childDummy.position.set(0, isUpper ? 0.1 : -0.25, 3.2);
            _childDummy.rotation.set(isUpper ? 0.25 : 0.48, 0, 0);
            _childDummy.scale.set(0.68, 0.06, 2.3);
            _childDummy.updateMatrix();
            _dummy.matrix.multiplyMatrices(_frondGroup.matrix, _childDummy.matrix);
            if (isUpper) leafDarkIM.setMatrixAt(ldIdx++, _dummy.matrix);
            else leafLightIM.setMatrixAt(llIdx++, _dummy.matrix);
        }
    }

    group.add(trunksIM, nutsIM, leafDarkIM, leafLightIM);
}
