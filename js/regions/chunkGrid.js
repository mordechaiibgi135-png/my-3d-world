import * as THREE from 'three';
import { MapData } from '../mapData.js';
import { unitPlaneGeo, voidMat, groundMats, freezeStaticGroup } from './meshHelpers.js';
import { collectQuarterRoads, buildRoadAndTrafficSystem } from './roadSystem.js';
import { buildSeaportChunk } from './seaportZone.js';
import { buildCivicSlot } from './civicZone.js';
import { buildHitechSlot } from './hitechZone.js';
import { buildCitySlot } from './cityZone.js';
import { buildForestSlot } from './forestZone.js';
import { buildMilitarySlot } from './militaryZone.js';
import { buildMountainsSlot } from './mountainsZone.js';
import { buildVolcanoSlot } from './volcanoZone.js';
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
import { buildRuralSlot } from './ruralZone.js';

const SLOT_BUILDERS = {
    orchards:  (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildOrchardsSlot(g, c, bx, bz, gx, gz, idx),
    city:      (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildCitySlot(g, c, l, bx, bz, gx, gz, idx),
    forest:    (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildForestSlot(g, wx, wz, bx, bz, gx, gz),
    mountains: (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx, anim) => buildMountainsSlot(g, bx, bz, cx, cz, gx, gz, idx, anim),
    volcano:   (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx, anim) => buildVolcanoSlot(g, c, bx, bz, cx, cz, gx, gz, idx, anim),
    military:  (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildMilitarySlot(g, c, bx, bz, gx, gz, idx),
    industry:  (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx, anim) => buildIndustrySlot(g, c, bx, bz, gx, gz, idx, anim),
    airport:   (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildAirportSlot(g, c, bx, bz, gx, gz, idx),
    amusement: (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildDeclaredBeachSlot(g, c, bx, bz, gx, gz, idx),
    ancient:   (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildAncientSlot(g, c, bx, bz, gx, gz, idx),
        shopping:  (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildShoppingSlot(g, c, l, bx, bz, gx, gz, idx),

    civic:     (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildCivicSlot(g, c, bx, bz, gx, gz, idx),
    dunes:     (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx, anim) => buildAmusementSlot(g, wx, wz, bx, bz, cx, cz, gx, gz, idx, c, anim),
    rural:     (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildRuralSlot(g, c, bx, bz, gx, gz, idx),
    villas:    (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildVillasSlot(g, c, l, bx, bz, gx, gz, idx),
    hitech:    (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildHitechSlot(g, c, bx, bz, gx, gz, idx),
    desert:    (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildDesertSlot(g, c, bx, bz, gx, gz, idx),
    beach:     (g, c, l, wx, wz, bx, bz, cx, cz, gx, gz, idx) => buildBeachSlot(g, c, bx, bz, gx, gz, idx)
};

export function buildGridCell(group, colliders, cx, cz, chunkSize, waterMat) {
    const wx = cx * chunkSize;
    const wz = cz * chunkSize;
    const qSize = chunkSize / 2;
    const lamps = [];
    const trafficLights = [];
    const animations = [];
    const roadTransforms = [];
    const lineTransforms = [];

    if (MapData.getRegionAt(cx * 2, cz * 2) === 'seaport') {
        buildSeaportChunk(group, colliders, wx, wz, cx, cz, waterMat);
        freezeStaticGroup(group);
        return { lamps, trafficLights, animations };
    }

    let hasAnyCity = false;
    const isOutOfBounds = (x, z) => x < -23 || x > 22 || z < -23 || z > 22;
    const isSeaNeighbor = (x, z) => {
        if (isOutOfBounds(x, z)) return false;
        const r = MapData.getRegionAt(x, z);
        return r === 'sea' || r === 'seaport';
    };

    const quarters = [
        { qx: -37.5, qz: -37.5, gx: cx * 2 - 1, gz: cz * 2 - 1 },
        { qx: 37.5,  qz: -37.5, gx: cx * 2,     gz: cz * 2 - 1 },
        { qx: -37.5, qz: 37.5,  gx: cx * 2 - 1, gz: cz * 2 },
        { qx: 37.5,  qz: 37.5,  gx: cx * 2,     gz: cz * 2 }
    ];

    quarters.forEach(({ qx, qz, gx, gz }, idx) => {
        const bx = wx + qx;
        const bz = wz + qz;

        if (isOutOfBounds(gx, gz)) {
            const voidGround = new THREE.Mesh(unitPlaneGeo, voidMat);
            voidGround.scale.set(qSize, qSize, 1);
            voidGround.rotation.x = -Math.PI / 2;
            voidGround.position.set(bx, 0.01, bz);
            group.add(voidGround);
            return;
        }

        const region = MapData.getRegionAt(gx, gz);
        const isSea = region === 'sea' || region === 'seaport';
        if (region === 'city') hasAnyCity = true;

        const bite = 4.5;
        const extLeft  = (!isSea && isSeaNeighbor(gx - 1, gz)) ? bite : 0;
        const extRight = (!isSea && isSeaNeighbor(gx + 1, gz)) ? bite : 0;
        const extTop   = (!isSea && isSeaNeighbor(gx, gz - 1)) ? bite : 0;
        const extBot   = (!isSea && isSeaNeighbor(gx, gz + 1)) ? bite : 0;

        if (region === 'sea') {
            const seaMesh = new THREE.Mesh(unitPlaneGeo, waterMat);
            seaMesh.scale.set(qSize, qSize, 1);
            seaMesh.rotation.x = -Math.PI / 2;
            seaMesh.position.set(bx, 0.02, bz);
            group.add(seaMesh);
        } else if (region !== 'beach' && region !== 'amusement' && region !== 'forest') {
            const ground = new THREE.Mesh(unitPlaneGeo, groundMats[region] || groundMats.forest);
            ground.scale.set(qSize + extLeft + extRight, qSize + extTop + extBot, 1);
            ground.rotation.x = -Math.PI / 2;
            ground.position.set(bx + (extRight - extLeft) * 0.5, 0.035, bz + (extBot - extTop) * 0.5);
            group.add(ground);
        }

        collectQuarterRoads(region, bx, bz, gx, gz, qSize, isSeaNeighbor, roadTransforms, lineTransforms);
        const builder = SLOT_BUILDERS[region];
        if (builder) builder(group, colliders, lamps, wx, wz, bx, bz, cx, cz, gx, gz, idx, animations);
    });

    buildRoadAndTrafficSystem(group, wx, wz, roadTransforms, lineTransforms, hasAnyCity, trafficLights);
    if (animations.length === 0) freezeStaticGroup(group);
    return { lamps, trafficLights, animations };
}
