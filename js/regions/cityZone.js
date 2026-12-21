import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';

let cachedCityAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת מדרכה פשוטה ונקייה: בטון אפור-בהיר עם חספוס עדין מאוד ללא קווים
function createSimpleSidewalkTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#9aa5b4';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 450; i++) {
        const px = (i * 73) % size;
        const py = (i * 139) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.10)' : 'rgba(30, 41, 59, 0.10)';
        ctx.fillRect(px, py, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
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
    const sidewalkMat = markShared(new THREE.MeshLambertMaterial({ map: createSimpleSidewalkTex() }));
    const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const treeTrunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const treeCrownMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));
    const sharedBulbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const sidewalkGeo = markShared(new THREE.PlaneGeometry(65, 65));
    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 5));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(1.4));

    cachedCityAssets = {
        wallMats, roofRimMat, stoneTrimMat, sidewalkMat, poleMat, sharedBulbMat,
        treeTrunkMat, treeCrownMat, unitBox, sidewalkGeo, poleGeo, bulbGeo, trunkGeo, crownGeo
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
