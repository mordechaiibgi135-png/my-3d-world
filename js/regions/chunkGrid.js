import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';
import { MapData } from '../mapData.js';
import {
    buildCivicSlot, buildSeaportChunk
} from './specialZones.js';
import { buildHitechSlot } from './hitechZone.js';
import { buildCitySlot } from './cityZone.js';
import { buildForestSlot } from './forestZone.js';
import { buildMilitarySlot } from './militaryZone.js';
import { buildMountainsSlot } from './mountainsZone.js';
import { buildDesertSlot } from './desertZone.js';
import { buildAncientSlot } from './ancientZone.js';
import { buildIndustrySlot } from './industryZone.js';
import { buildVillasSlot } from './villasZone.js';
import { buildShoppingSlot } from './shoppingZone.js';
import { buildAmusementSlot } from './amusementZone.js';
import { buildAirportSlot } from './airportZone.js';
import { buildBeachSlot } from './beachZone.js';
import { buildDeclaredBeachSlot } from './declaredBeachZone.js';

function markShared(item) {
    item.userData.shared = true;
    return item;
}

const colorMatCache = new Map();
function getSharedColorMat(color) {
    if (!colorMatCache.has(color)) {
        colorMatCache.set(color, markShared(new THREE.MeshLambertMaterial({ color })));
    }
    return colorMatCache.get(color);
}

const buildingTexCache = new Map();
function getCachedBuildingTex(color) {
    if (!buildingTexCache.has(color)) {
        const tex = TextureGenerator.createBuildingTexture(color);
        tex.repeat.set(2, 3);
        buildingTexCache.set(color, tex);
    }
    return buildingTexCache.get(color);
}

const unitPlaneGeo = markShared(new THREE.PlaneGeometry(1, 1));
const unitBoxGeo = markShared(new THREE.BoxGeometry(1, 1, 1));
const pineTrunkGeo = markShared(new THREE.CylinderGeometry(0.24, 0.42, 3.0, 5));
const pineCrownGeo = markShared(new THREE.ConeGeometry(2.2, 7.0, 6));
const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(2.0));
const palmTrunkGeo = markShared(new THREE.CylinderGeometry(0.24, 0.42, 4.8, 5));
const palmCrownGeo = markShared(new THREE.ConeGeometry(2.6, 1.7, 6));
const tlPoleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.14, 4.4, 6));
const tlBulbGeo = markShared(new THREE.SphereGeometry(0.12, 6, 6));

const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x4e270a }));
const pineMat = markShared(new THREE.MeshLambertMaterial({ color: 0x145a32, flatShading: true }));
const oakMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1b5e20, flatShading: true }));
const orchardMat = markShared(new THREE.MeshLambertMaterial({ color: 0x22c55e, flatShading: true }));
const palmMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));
const roadMat = markShared(new THREE.MeshLambertMaterial({ color: 0x22252a }));
const lineMat = markShared(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
const zebraMat = markShared(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
const voidMat = markShared(new THREE.MeshBasicMaterial({ color: 0x000000 }));
const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e272e }));
const boxMat = markShared(new THREE.MeshLambertMaterial({ color: 0x111111 }));
const wireMat = markShared(new THREE.MeshBasicMaterial({ color: 0x64748b, wireframe: true }));

const groundMats = {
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
    desert: markShared(new THREE.MeshLambertMaterial({ color: 0xc86d3b })),
    forest: markShared(new THREE.MeshLambertMaterial({ color: 0x3e6b43 }))
};

const _dummy = new THREE.Object3D();

function createPlaneInstancedMesh(transforms, material) {
    if (transforms.length === 0) return null;
    const im = new THREE.InstancedMesh(unitPlaneGeo, material, transforms.length);
    for (let i = 0; i < transforms.length; i++) {
        const t = transforms[i];
        _dummy.position.set(t.x, t.y, t.z);
        _dummy.rotation.set(-Math.PI / 2, 0, 0);
        _dummy.scale.set(t.sx, t.sz, 1);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
    }
    im.matrixAutoUpdate = false;
    im.updateMatrix();
    return im;
}
