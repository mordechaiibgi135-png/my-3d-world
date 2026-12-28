import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';

let cachedShopAssets = null;

export function markShared(item) {
    item.userData.shared = true;
    return item;
}

export function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const glassColors = ['#1e3a5f', '#24476e', '#2c527a', '#1b3554'];
    const glassMats = glassColors.map(c => {
        const tex = TextureGenerator.createBuildingTexture(c);
        tex.repeat.set(3, 2);
        return markShared(new THREE.MeshStandardMaterial({
            color: 0xffffff, map: tex, roughness: 0.25, metalness: 0.35
        }));
    });

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        glassMats,
        stoneFacadeMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.15 })),
        warmStoneMat: markShared(new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.65 })),
        darkSteelMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.55 })),
        canopyGlassMat: markShared(new THREE.MeshStandardMaterial({
            color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.4
        })),
        doorGlowMat: markShared(new THREE.MeshBasicMaterial({ color: 0xfef3c7 })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })),
        grassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedShopAssets;
}
