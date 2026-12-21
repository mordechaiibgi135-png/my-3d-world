import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';

let cachedCityAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת מדרכה עירונית ריאליסטית: מרצפות בטון מדורגות, מישקים וחספוס טבעי
function createCitySidewalkTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#9aa5b4';
    ctx.fillRect(0, 0, size, size);

    const rows = 4;
    const cols = 4;
    const tileH = size / rows;
    const tileW = size / cols;

    for (let r = 0; r < rows; r++) {
        const y = r * tileH;
        const offset = (r % 2) * (tileW * 0.5);
        for (let col = -1; col <= cols; col++) {
            const x = offset + col * tileW;
            const shade = (r * 3 + col) % 3;
            ctx.fillStyle = shade === 0 ? '#a3aebc' : (shade === 1 ? '#94a0b0' : '#aeb8c5');
            ctx.fillRect(x + 1, y + 1, tileW - 2, tileH - 2);

            // הדגשת אור עדינה בחלק העליון של המרצפת וצל בחלק התחתון
            ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
            ctx.fillRect(x + 1, y + 1, tileW - 2, 1.5);
            ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 0.5, y + 0.5, tileW - 1, tileH - 1);
        }
    }

    // חספוס בטון עדין
    for (let i = 0; i < 650; i++) {
        const px = (i * 73) % size;
        const py = (i * 139) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.12)' : 'rgba(30, 41, 59, 0.12)';
        ctx.fillRect(px, py, 1.5, 1.5);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
}

function getCityAssets() {
    if (cachedCityAssets) return cachedCityAssets;

    const wallColors = ['#d6ccc2', '#cbd5e1', '#e2d9c8', '#b8c4d0', '#d5bdaf'];
    const wallMats = wallColors.map(c => {
        const tex = TextureGenerator.createBuildingTexture(c);
        tex.repeat.set(2, 2);
        return markShared(new THREE.MeshLambertMaterial({ color: 0xffffff, map: tex }));
    });

    const roofRimMat = markShared(new THREE.MeshLambertMaterial({ color: 0x64748b }));
    const stoneTrimMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
    const sidewalkMat = markShared(new THREE.MeshLambertMaterial({ map: createCitySidewalkTex() }));
    const curbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
    const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const treeTrunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const treeCrownMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));
    const sharedBulbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const sidewalkGeo = markShared(new THREE.PlaneGeometry(64, 64));
    const curbGeo = markShared(new THREE.PlaneGeometry(65.4, 65.4));
    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 5));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(1.4));

    cachedCityAssets = {
        wallMats, roofRimMat, stoneTrimMat, sidewalkMat, curbMat, poleMat, sharedBulbMat,
        treeTrunkMat, treeCrownMat, unitBox, sidewalkGeo, curbGeo, poleGeo, bulbGeo, trunkGeo, crownGeo
    };
    return cachedCityAssets;
}
function addCityBlock(group, colliders, unitBox, x, y, z, w, h, d, mat, addCollider = true) {
    const mesh = new THREE.Mesh(unitBox, mat);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    group.add(mesh);
    if (addCollider) {
        const hw = w * 0.5;
        const hh = h * 0.5;
        const hd = d * 0.5;
        colliders.push(new THREE.Box3(
            new THREE.Vector3(x - hw, y - hh, z - hd),
            new THREE.Vector3(x + hw, y + hh, z + hd)
        ));
    }
}

export function buildCitySlot(group, colliders, lamps, bx, bz, gx, gz, idx) {
    const assets = getCityAssets();
    const {
        wallMats, roofRimMat, stoneTrimMat, sidewalkMat, curbMat, poleMat, sharedBulbMat,
        treeTrunkMat, treeCrownMat, unitBox, sidewalkGeo, curbGeo, poleGeo, bulbGeo, trunkGeo, crownGeo
    } = assets;

    // אבן שפה בהיקף המדרכה + ריצוף מדרכה עירוני מפורט
    const curb = new THREE.Mesh(curbGeo, curbMat);
    curb.rotation.x = -Math.PI / 2;
    curb.position.set(bx, 0.075, bz);

    const sidewalk = new THREE.Mesh(sidewalkGeo, sidewalkMat);
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.set(bx, 0.085, bz);
    group.add(curb, sidewalk);

    const subOffsets = [[-16, -16], [16, -16], [-16, 16], [16, 16]];
    for (let bIdx = 0; bIdx < subOffsets.length; bIdx++) {
        const [ox, oz] = subOffsets[bIdx];
        const tx = bx + ox;
        const tz = bz + oz;
        const seed = Math.abs(Math.sin(tx * 13.7 + tz * 29.3));
        const style = (Math.abs(gx + gz) + idx + bIdx) % 3;
        const wallMat = wallMats[(Math.abs(gx * 2 + gz) + bIdx) % wallMats.length];
        const h = 12 + Math.floor(seed * 15);

        if (style === 0) {
            addCityBlock(group, colliders, unitBox, tx, h / 2, tz, 22, h, 16, wallMat);
            addCityBlock(group, colliders, unitBox, tx, h + 0.25, tz, 22.3, 0.5, 16.3, stoneTrimMat, false);
        } else if (style === 1) {
            const h1 = Math.floor(h * 0.65);
            const h2 = h - h1;
            addCityBlock(group, colliders, unitBox, tx, h1 / 2, tz, 20, h1, 20, wallMat);
            addCityBlock(group, colliders, unitBox, tx, h1 + h2 / 2, tz, 14, h2, 14, wallMat);
            addCityBlock(group, colliders, unitBox, tx, h1 + h2 + 0.2, tz, 14.3, 0.4, 14.3, roofRimMat, false);
        } else {
            addCityBlock(group, colliders, unitBox, tx, h / 2, tz, 18, h, 20, wallMat);
            addCityBlock(group, colliders, unitBox, tx, h + 0.25, tz, 18.3, 0.5, 20.3, roofRimMat, false);
        }
    }

    const lampDefs = [
        { x: bx - 31.5, z: bz - 14, dx: -1, dz: 0 },
        { x: bx + 31.5, z: bz + 14, dx:  1, dz: 0 },
        { x: bx + 14, z: bz - 31.5, dx:  0, dz: -1 },
        { x: bx - 14, z: bz + 31.5, dx:  0, dz:  1 }
    ];

    const polesIM = new THREE.InstancedMesh(poleGeo, poleMat, lampDefs.length);
    const armsIM = new THREE.InstancedMesh(unitBox, poleMat, lampDefs.length);
    const bulbsIM = new THREE.InstancedMesh(bulbGeo, sharedBulbMat, lampDefs.length);
    const armLen = 1.6;

    for (let i = 0; i < lampDefs.length; i++) {
        const l = lampDefs[i];
        _dummy.rotation.set(0, 0, 0);

        _dummy.position.set(l.x, 3.18, l.z);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        polesIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(l.x + l.dx * (armLen * 0.5), 6.18, l.z + l.dz * (armLen * 0.5));
        _dummy.scale.set(l.dx !== 0 ? armLen : 0.12, 0.12, l.dz !== 0 ? armLen : 0.12);
        _dummy.updateMatrix();
        armsIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(l.x + l.dx * (armLen - 0.15), 6.08, l.z + l.dz * (armLen - 0.15));
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        bulbsIM.setMatrixAt(i, _dummy.matrix);
    }
    group.add(polesIM, armsIM, bulbsIM);
    if (!lamps.includes(sharedBulbMat)) lamps.push(sharedBulbMat);

    const treeOffsets = [[-27, -27], [27, 27]];
    const trunksIM = new THREE.InstancedMesh(trunkGeo, treeTrunkMat, treeOffsets.length);
    const crownsIM = new THREE.InstancedMesh(crownGeo, treeCrownMat, treeOffsets.length);

    for (let i = 0; i < treeOffsets.length; i++) {
        const [lx, lz] = treeOffsets[i];
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);

        _dummy.position.set(bx + lx, 1.0, bz + lz);
        _dummy.updateMatrix();
        trunksIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(bx + lx, 2.8, bz + lz);
        _dummy.updateMatrix();
        crownsIM.setMatrixAt(i, _dummy.matrix);
    }
    group.add(trunksIM, crownsIM);
}
