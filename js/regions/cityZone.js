import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';

let cachedCityAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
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
    const sidewalkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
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

export function buildCitySlot(group, colliders, lamps, bx, bz, gx, gz, idx) {
    const assets = getCityAssets();
    const {
        wallMats, roofRimMat, stoneTrimMat, sidewalkMat, poleMat, sharedBulbMat,
        treeTrunkMat, treeCrownMat, unitBox, sidewalkGeo, poleGeo, bulbGeo, trunkGeo, crownGeo
    } = assets;

    const sidewalk = new THREE.Mesh(sidewalkGeo, sidewalkMat);
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.set(bx, 0.08, bz);
    group.add(sidewalk);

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
