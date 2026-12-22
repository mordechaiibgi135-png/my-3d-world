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
import { buildOrchardsSlot } from './orchardsZone.js';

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
export function buildGridCell(group, colliders, cx, cz, chunkSize, waterMat) {
    const wx = cx * chunkSize;
    const wz = cz * chunkSize;
    const qSize = chunkSize / 2;

    const lamps = [];
    const trafficLights = [];
    const animations = [];
    const roadTransforms = [];
    const lineTransforms = [];

    const quarters = [
        { qx: -37.5, qz: -37.5, gx: cx * 2 - 1, gz: cz * 2 - 1 },
        { qx: 37.5,  qz: -37.5, gx: cx * 2,     gz: cz * 2 - 1 },
        { qx: -37.5, qz: 37.5,  gx: cx * 2 - 1, gz: cz * 2 },
        { qx: 37.5,  qz: 37.5,  gx: cx * 2,     gz: cz * 2 }
    ];

    const baseRegion = MapData.getRegionAt(cx * 2, cz * 2);
    if (baseRegion === 'seaport') {
        buildSeaportChunk(group, colliders, wx, wz, cx, cz, waterMat);
        freezeStaticGroup(group);
        return { lamps, trafficLights, animations };
    }

    let hasAnyCity = false;

    quarters.forEach(({ qx, qz, gx, gz }, idx) => {
        const bx = wx + qx;
        const bz = wz + qz;

        if (gx < -23 || gx > 22 || gz < -23 || gz > 22) {
            const voidGround = new THREE.Mesh(unitPlaneGeo, voidMat);
            voidGround.scale.set(qSize, qSize, 1);
            voidGround.rotation.x = -Math.PI / 2;
            voidGround.position.set(bx, 0.01, bz);
            group.add(voidGround);
            return;
        }

        const region = MapData.getRegionAt(gx, gz);
        if (region === 'city') hasAnyCity = true;

        if (region !== 'beach' && region !== 'amusement') {
            const gMat = (region === 'sea' || region === 'seaport') ? waterMat : (groundMats[region] || groundMats.forest);
            const ground = new THREE.Mesh(unitPlaneGeo, gMat);
            ground.scale.set(qSize, qSize, 1);
            ground.rotation.x = -Math.PI / 2;
            ground.position.set(bx, 0.02, bz);
            group.add(ground);
        }

        const hasRoads = !['sea', 'mountains', 'airport', 'seaport', 'amusement'].includes(region);
        if (hasRoads) {
            const roadW = 10;
            const isSea = (r) => r === 'sea' || r === 'seaport';

            [-37.5, 37.5].forEach(offset => {
                const nZ = MapData.getRegionAt(gx, offset < 0 ? gz - 1 : gz + 1);
                const skipEW = region === 'beach' && isSea(nZ);
                if (!skipEW) {
                    roadTransforms.push({ x: bx, y: 0.16, z: bz + offset, sx: qSize + roadW, sz: roadW });
                    for (let step = -20; step <= 20; step += 10) {
                        lineTransforms.push({ x: bx + step, y: 0.18, z: bz + offset, sx: 4.5, sz: 0.32 });
                    }
                }

                const nX = MapData.getRegionAt(offset < 0 ? gx - 1 : gx + 1, gz);
                const skipNS = region === 'beach' && isSea(nX);
                if (!skipNS) {
                    roadTransforms.push({ x: bx + offset, y: 0.165, z: bz, sx: roadW, sz: qSize + roadW });
                    for (let step = -20; step <= 20; step += 10) {
                        lineTransforms.push({ x: bx + offset, y: 0.18, z: bz + step, sx: 0.32, sz: 4.5 });
                    }
                }
            });
        }

        if (region === 'orchards') {
            buildOrchardsSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'city') {
            buildCitySlot(group, colliders, lamps, bx, bz, gx, gz, idx);
        } else if (region === 'forest') {
            buildForestSlot(group, wx, wz, bx, bz, gx, gz);
        } else if (region === 'mountains') {
            buildMountainsSlot(group, bx, bz, cx, cz, gx, gz, idx);
        } else if (region === 'military') {
            buildMilitarySlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'industry') {
            buildIndustrySlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'airport') {
            buildAirportSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'amusement') {
            buildDeclaredBeachSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'ancient') {
            buildAncientSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'shopping') {
            buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'civic') {
            buildCivicSlot(group, colliders, bx, bz, idx);
        } else if (region === 'dunes') {
            buildAmusementSlot(group, wx, wz, bx, bz, cx, cz, gx, gz, idx, colliders, animations);
        } else if (region === 'rural') {
            if (idx === 0 || idx === 3) {
                const field = new THREE.Mesh(unitPlaneGeo, getSharedColorMat(idx === 0 ? 0xa3e635 : 0xd97706));
                field.scale.set(54, 54, 1);
                field.rotation.x = -Math.PI / 2; field.position.set(bx, 0.12, bz);
                group.add(field);
            } else if (idx === 1) {
                addVilla(group, colliders, bx - 10, bz - 10, 14, 7.5, 11, 0xb91c1c, 0x334155);
                addVilla(group, colliders, bx + 12, bz + 12, 11, 5, 9, 0xfef3c7, 0x78350f);
            } else {
                const legs = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.8, 12, 6), wireMat);
                legs.position.set(bx, 6, bz);
                const tank = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 6, 10), getSharedColorMat(0xcbd5e1));
                tank.position.set(bx, 15, bz);
                group.add(legs, tank);
                addFastTree(group, bx + 16, bz - 14, 0, 0.95);
            }
        } else if (region === 'villas') {
            buildVillasSlot(group, colliders, lamps, bx, bz, gx, gz, idx);
        } else if (region === 'hitech') {
            buildHitechSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'desert') {
            buildDesertSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'beach') {
            buildBeachSlot(group, colliders, bx, bz, gx, gz, idx);
        }
    });
