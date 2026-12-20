import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';

let cachedAssets = null;

function getHitechAssets() {
    if (cachedAssets) return cachedAssets;

    const glassColors = ['#1f4e78', '#245885', '#1b4366', '#2c6696'];
    const glassMats = glassColors.map(c => {
        const tex = TextureGenerator.createBuildingTexture(c);
        tex.repeat.set(2, 4);
        return new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.25, metalness: 0.35 });
    });

    const trimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.5 });
    const plazaMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 });
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    const treeCrownMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, flatShading: true });

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const octGeo = new THREE.CylinderGeometry(1, 1, 1, 8);
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5);
    const crownGeo = new THREE.DodecahedronGeometry(1.55);

    cachedAssets = {
        glassMats, trimMat, darkSteelMat, plazaMat, grassMat,
        treeTrunkMat, treeCrownMat, unitBox, octGeo, trunkGeo, crownGeo
    };
    return cachedAssets;
}

function addTowerPart(group, colliders, unitBox, x, y, z, w, h, d, mat, addCollider = true) {
    const mesh = new THREE.Mesh(unitBox, mat);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    group.add(mesh);
    if (addCollider) colliders.push(new THREE.Box3().setFromObject(mesh));
}

export function buildHitechSlot(group, colliders, bx, bz, gx, gz, idx) {
    const assets = getHitechAssets();
    const { glassMats, trimMat, darkSteelMat, plazaMat, grassMat, treeTrunkMat, treeCrownMat, unitBox, octGeo } = assets;

    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(63, 63), plazaMat);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.08, bz);
    group.add(plaza);

    const centralLawn = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), grassMat);
    centralLawn.rotation.x = -Math.PI / 2;
    centralLawn.position.set(bx, 0.11, bz);
    group.add(centralLawn);

    const subOffsets = [[-16.5, -16.5], [16.5, -16.5], [-16.5, 16.5], [16.5, 16.5]];

    subOffsets.forEach(([ox, oz], sIdx) => {
        const tx = bx + ox;
        const tz = bz + oz;
        const seed = Math.abs(Math.sin(tx * 11.7 + tz * 23.9));
        const shapeType = (Math.abs(gx + gz) + idx + sIdx) % 4;
        const glassMat = glassMats[(Math.abs(gx * 2 + gz) + sIdx) % glassMats.length];
        const baseH = 34 + Math.floor(seed * 30);

        if (shapeType === 0) {
            const h1 = Math.floor(baseH * 0.65);
            const h2 = baseH - h1;
            addTowerPart(group, colliders, unitBox, tx, h1 / 2, tz, 18, h1, 18, glassMat);
            addTowerPart(group, colliders, unitBox, tx, h1 + h2 / 2, tz, 13, h2, 13, glassMat);
            addTowerPart(group, colliders, unitBox, tx, h1 + h2 + 0.5, tz, 13.6, 1.0, 13.6, trimMat, false);
        } else if (shapeType === 1) {
            addTowerPart(group, colliders, unitBox, tx, baseH / 2, tz, 17, baseH, 17, glassMat);
            addTowerPart(group, colliders, unitBox, tx, baseH + 1.4, tz, 14, 2.8, 14, darkSteelMat, false);
            addTowerPart(group, colliders, unitBox, tx, baseH + 0.3, tz, 17.5, 0.6, 17.5, trimMat, false);
        } else if (shapeType === 2) {
            const cyl = new THREE.Mesh(octGeo, glassMat);
            cyl.scale.set(9.0, baseH, 9.0);
            cyl.position.set(tx, baseH / 2, tz);
            group.add(cyl);
            colliders.push(new THREE.Box3().setFromObject(cyl));
            const cap = new THREE.Mesh(octGeo, trimMat);
            cap.scale.set(8.5, 1.2, 8.5);
            cap.position.set(tx, baseH + 0.6, tz);
            group.add(cap);
        } else {
            addTowerPart(group, colliders, unitBox, tx - 2.5, baseH / 2, tz, 13, baseH, 17, glassMat);
            const wingH = Math.floor(baseH * 0.72);
            addTowerPart(group, colliders, unitBox, tx + 5.5, wingH / 2, tz + 2, 7, wingH, 12, glassMat);
            addTowerPart(group, colliders, unitBox, tx - 2.5, baseH + 0.4, tz, 13.5, 0.8, 17.5, trimMat, false);
        }
    });

    [[0, -24], [0, 24], [-24, 0], [24, 0], [-4.5, -4.5], [4.5, 4.5]].forEach(([lx, lz]) => {
        const trunk = new THREE.Mesh(assets.trunkGeo, treeTrunkMat);
        trunk.position.set(bx + lx, 1.1, bz + lz);
        const crown = new THREE.Mesh(assets.crownGeo, treeCrownMat);
        crown.position.set(bx + lx, 3.1, bz + lz);
        group.add(trunk, crown);
    });
}
