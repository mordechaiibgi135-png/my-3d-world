import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';

export function markShared(item) {
    item.userData.shared = true;
    return item;
}

export const unitPlaneGeo = markShared(new THREE.PlaneGeometry(1, 1));
export const unitBoxGeo = markShared(new THREE.BoxGeometry(1, 1, 1));
export const voidMat = markShared(new THREE.MeshBasicMaterial({ color: 0x000000 }));

const pineTrunkGeo = markShared(new THREE.CylinderGeometry(0.24, 0.42, 3.0, 5));
const pineCrownGeo = markShared(new THREE.ConeGeometry(2.2, 7.0, 6));
const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(2.0));
const palmTrunkGeo = markShared(new THREE.CylinderGeometry(0.24, 0.42, 4.8, 5));
const palmCrownGeo = markShared(new THREE.ConeGeometry(2.6, 1.7, 6));

const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x4e270a }));
const pineMat = markShared(new THREE.MeshLambertMaterial({ color: 0x145a32, flatShading: true }));
const oakMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1b5e20, flatShading: true }));
const palmMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));

export const groundMats = {
    beach: markShared(new THREE.MeshLambertMaterial({ color: 0xebd07a })),
    amusement: markShared(new THREE.MeshLambertMaterial({ color: 0xebd07a })),
    city: markShared(new THREE.MeshLambertMaterial({ color: 0x7f8c8d })),
    shopping: markShared(new THREE.MeshLambertMaterial({ color: 0x64748b })),
    civic: markShared(new THREE.MeshLambertMaterial({ color: 0x64748b })),
    villas: markShared(new THREE.MeshLambertMaterial({ color: 0x3b7a38 })),
    rural: markShared(new THREE.MeshLambertMaterial({ color: 0x65a30d })),
    orchards: markShared(new THREE.MeshLambertMaterial({ color: 0x4d7c0f })),
    hitech: markShared(new THREE.MeshLambertMaterial({ color: 0x334155 })),
    industry: markShared(new THREE.MeshLambertMaterial({ color: 0x566573 })),
    military: markShared(new THREE.MeshLambertMaterial({ color: 0x424949 })),
    airport: markShared(new THREE.MeshLambertMaterial({ color: 0x334155 })),
    ancient: markShared(new THREE.MeshLambertMaterial({ color: 0xd9b37c })),
    dunes: markShared(new THREE.MeshLambertMaterial({ color: 0xf59e0b })),
    mountains: markShared(new THREE.MeshLambertMaterial({ color: 0xf1f5f9 })),
    volcano: markShared(new THREE.MeshLambertMaterial({ color: 0x26211e })),
    desert: markShared(new THREE.MeshLambertMaterial({ color: 0xc86d3b })),
    forest: markShared(new THREE.MeshLambertMaterial({ color: 0x173322 }))
};

const colorMatCache = new Map();
export function getSharedColorMat(color) {
    if (!colorMatCache.has(color)) {
        colorMatCache.set(color, markShared(new THREE.MeshLambertMaterial({ color })));
    }
    return colorMatCache.get(color);
}

const buildingTexCache = new Map();
export function getCachedBuildingTex(color) {
    if (!buildingTexCache.has(color)) {
        const tex = TextureGenerator.createBuildingTexture(color);
        tex.repeat.set(2, 3);
        buildingTexCache.set(color, tex);
    }
    return buildingTexCache.get(color);
}

export function freezeStaticGroup(group) {
    group.traverse((obj) => {
        obj.matrixAutoUpdate = false;
        obj.updateMatrix();
    });
}

export function addTexturedBuilding(group, colliders, x, z, w, h, d, color) {
    const tex = getCachedBuildingTex(color);
    const mesh = new THREE.Mesh(unitBoxGeo, new THREE.MeshLambertMaterial({ color: 0xffffff, map: tex }));
    mesh.scale.set(w, h, d);
    mesh.position.set(x, h / 2, z);
    group.add(mesh);
    colliders.push(new THREE.Box3().setFromObject(mesh));
}

export function addVilla(group, colliders, x, z, w, h, d, wallColor, roofColor) {
    addBox(group, colliders, x, z, w, h, d, wallColor);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), getSharedColorMat(roofColor));
    roof.position.set(x, h + h * 0.27, z);
    roof.rotation.y = Math.PI / 4;
    group.add(roof);
}

export function addBox(group, colliders, x, z, w, h, d, color) {
    const mesh = new THREE.Mesh(unitBoxGeo, getSharedColorMat(color));
    mesh.scale.set(w, h, d);
    mesh.position.set(x, h / 2, z);
    group.add(mesh);
    colliders.push(new THREE.Box3().setFromObject(mesh));
}

export function addFastTree(group, x, z, type, scale = 1.0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.set(scale, scale, scale);
    const t = new THREE.Mesh(type === 3 ? palmTrunkGeo : pineTrunkGeo, trunkMat);
    t.position.y = type === 3 ? 2.4 : 1.5;
    const c = new THREE.Mesh(type === 3 ? palmCrownGeo : (type === 1 ? pineCrownGeo : oakCrownGeo), type === 3 ? palmMat : (type === 1 ? pineMat : oakMat));
    c.position.y = type === 3 ? 5.0 : (type === 1 ? 5.5 : 4.0);
    g.add(t, c);
    group.add(g);
}
