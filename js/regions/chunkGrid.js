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

const buildingTexCache = new Map();
function getCachedBuildingTex(color) {
    if (!buildingTexCache.has(color)) {
        const tex = TextureGenerator.createBuildingTexture(color);
        tex.repeat.set(2, 3);
        buildingTexCache.set(color, tex);
    }
    return buildingTexCache.get(color);
}

const unitPlaneGeo = new THREE.PlaneGeometry(1, 1);
const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
const pineTrunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 3.0, 5);
const pineCrownGeo = new THREE.ConeGeometry(2.2, 7.0, 6);
const oakCrownGeo = new THREE.DodecahedronGeometry(2.0);
const palmTrunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 4.8, 5);
const palmCrownGeo = new THREE.ConeGeometry(2.6, 1.7, 6);

const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4e270a, roughness: 0.95 });
const pineMat = new THREE.MeshStandardMaterial({ color: 0x145a32, flatShading: true });
const oakMat = new THREE.MeshStandardMaterial({ color: 0x1b5e20, flatShading: true });
const orchardMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, flatShading: true });
const palmMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, flatShading: true });
const roadMat = new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.85 });
const lineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
const zebraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
const voidMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e272e, metalness: 0.7 });
const boxMat = new THREE.MeshStandardMaterial({ color: 0x111111 });

const groundMats = {
    beach: new THREE.MeshStandardMaterial({ color: 0xebd07a, roughness: 0.9 }),
    amusement: new THREE.MeshStandardMaterial({ color: 0xebd07a, roughness: 0.9 }), // החוף המוכרז!
    city: new THREE.MeshStandardMaterial({ color: 0x7f8c8d, roughness: 0.9 }),
    shopping: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 }),
    civic: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 }),
    villas: new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.9 }),
    rural: new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.9 }),
    orchards: new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 }),
    hitech: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 }),
    industry: new THREE.MeshStandardMaterial({ color: 0x566573, roughness: 0.9 }),
    military: new THREE.MeshStandardMaterial({ color: 0x424949, roughness: 0.9 }),
    airport: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 }),
    ancient: new THREE.MeshStandardMaterial({ color: 0xd9b37c, roughness: 0.9 }),
    dunes: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85 }), // עיר השעשועים החדשה!
    mountains: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 }),
    desert: new THREE.MeshStandardMaterial({ color: 0xc86d3b, roughness: 0.9 }),
    forest: new THREE.MeshStandardMaterial({ color: 0x3e6b43, roughness: 0.9 })
};

export function buildGridCell(group, colliders, cx, cz, chunkSize, waterMat) {
    const wx = cx * chunkSize;
    const wz = cz * chunkSize;
    const qSize = chunkSize / 2;

    const lamps = [];
    const trafficLights = [];
    const quarters = [
        { qx: -37.5, qz: -37.5, gx: cx * 2 - 1, gz: cz * 2 - 1 },
        { qx: 37.5,  qz: -37.5, gx: cx * 2,     gz: cz * 2 - 1 },
        { qx: -37.5, qz: 37.5,  gx: cx * 2 - 1, gz: cz * 2 },
        { qx: 37.5,  qz: 37.5,  gx: cx * 2,     gz: cz * 2 }
    ];
    const subOffsets = [[-15, -15], [15, -15], [-15, 15], [15, 15]];

    const baseRegion = MapData.getRegionAt(cx * 2, cz * 2);
    if (baseRegion === 'seaport') { buildSeaportChunk(group, colliders, wx, wz, cx, cz, waterMat); return { lamps, trafficLights }; }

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
        const seed = Math.abs(Math.sin(bx * 12.9 + bz * 78.2));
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
                    const rEW = new THREE.Mesh(unitPlaneGeo, roadMat);
                    rEW.scale.set(qSize + roadW, roadW, 1);
                    rEW.rotation.x = -Math.PI / 2; rEW.position.set(bx, 0.16, bz + offset);
                    group.add(rEW);
                    for (let step = -20; step <= 20; step += 10) {
                        const l1 = new THREE.Mesh(unitPlaneGeo, lineMat);
                        l1.scale.set(4.5, 0.32, 1); l1.rotation.x = -Math.PI / 2; l1.position.set(bx + step, 0.18, bz + offset);
                        group.add(l1);
                    }
                }

                const nX = MapData.getRegionAt(offset < 0 ? gx - 1 : gx + 1, gz);
                const skipNS = region === 'beach' && isSea(nX);
                if (!skipNS) {
                    const rNS = new THREE.Mesh(unitPlaneGeo, roadMat);
                    rNS.scale.set(roadW, qSize + roadW, 1);
                    rNS.rotation.x = -Math.PI / 2; rNS.position.set(bx + offset, 0.165, bz);
                    group.add(rNS);
                    for (let step = -20; step <= 20; step += 10) {
                        const l2 = new THREE.Mesh(unitPlaneGeo, lineMat);
                        l2.scale.set(0.32, 4.5, 1); l2.rotation.x = -Math.PI / 2; l2.position.set(bx + offset, 0.18, bz + step);
                        group.add(l2);
                    }
                }
            });
        }





        if (region === 'orchards') {
            const coords = [];
            for (let x = -22; x <= 22; x += 11) {
                for (let z = -22; z <= 22; z += 11) coords.push({ x: bx + x, z: bz + z });
            }
            const trunks = new THREE.InstancedMesh(pineTrunkGeo, trunkMat, coords.length);
            const crowns = new THREE.InstancedMesh(oakCrownGeo, orchardMat, coords.length);
            const dummy = new THREE.Object3D();
            coords.forEach((p, i) => {
                dummy.position.set(p.x, 1.4, p.z); dummy.scale.set(0.85, 0.9, 0.85); dummy.updateMatrix();
                trunks.setMatrixAt(i, dummy.matrix);
                dummy.position.set(p.x, 3.8, p.z); dummy.updateMatrix();
                crowns.setMatrixAt(i, dummy.matrix);
            });
            group.add(trunks, crowns);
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
            // האיזור שהיה פעם עיר שעשועים הפך לחוף המוכרז!
            buildDeclaredBeachSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'ancient') {
            buildAncientSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'shopping') {
            buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'civic') {
            buildCivicSlot(group, colliders, bx, bz, idx);
        } else if (region === 'dunes') {
            // איזור הדיונות נמחק ובמקומו נבנית עיר השעשועים המטורפת!
            buildAmusementSlot(group, wx, wz, bx, bz, cx, cz, gx, gz, idx);
        } else if (region === 'rural') {
            if (idx === 0 || idx === 3) {
                const field = new THREE.Mesh(unitPlaneGeo, new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xa3e635 : 0xd97706 }));
                field.scale.set(54, 54, 1);
                field.rotation.x = -Math.PI / 2; field.position.set(bx, 0.12, bz);
                group.add(field);
            } else if (idx === 1) {
                addVilla(group, colliders, bx - 10, bz - 10, 14, 7.5, 11, 0xb91c1c, 0x334155);
                addVilla(group, colliders, bx + 12, bz + 12, 11, 5, 9, 0xfef3c7, 0x78350f);
            } else {
                const legs = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.8, 12, 6), new THREE.MeshStandardMaterial({ color: 0x64748b, wireframe: true }));
                legs.position.set(bx, 6, bz);
                const tank = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 6, 12), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.6 }));
                tank.position.set(bx, 15, bz);
                group.add(legs, tank);
                addFastTree(group, bx + 16, bz - 14, 0, 0.95);
            }
        } else if (region === 'villas') {
            buildVillasSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'hitech') {
            buildHitechSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'desert') {
            buildDesertSlot(group, colliders, bx, bz, gx, gz, idx);
        } else if (region === 'beach') {
            buildBeachSlot(group, colliders, bx, bz, gx, gz, idx);
        }
    });

    if (hasAnyCity) {
        for (let s = -3.6; s <= 3.6; s += 1.8) {
            const zN = new THREE.Mesh(unitPlaneGeo, zebraMat);
            zN.scale.set(0.9, 2.2, 1); zN.rotation.x = -Math.PI / 2; zN.position.set(wx + s, 0.18, wz + 7.2);
            const zS = zN.clone(); zS.position.set(wx + s, 0.18, wz - 7.2);
            const zE = new THREE.Mesh(unitPlaneGeo, zebraMat);
            zE.scale.set(2.2, 0.9, 1); zE.rotation.x = -Math.PI / 2; zE.position.set(wx + 7.2, 0.18, wz + s);
            const zW = zE.clone(); zW.position.set(wx - 7.2, 0.18, wz + s);
            group.add(zN, zS, zE, zW);
        }

        [[-6.2, -9.0, Math.PI, false], [6.2, 9.0, 0, false], [-9.0, 6.2, -Math.PI / 2, true], [9.0, -6.2, Math.PI / 2, true]].forEach(([tx, tz, rotY, isEW]) => {
            const tlGroup = new THREE.Group(); tlGroup.position.set(wx + tx, 0.05, wz + tz); tlGroup.rotation.y = rotY;
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.4, 6), poleMat); pole.position.y = 2.2;
            const box = new THREE.Mesh(unitBoxGeo, boxMat); box.scale.set(0.42, 1.2, 0.36); box.position.y = 4.2;
            const redMat = new THREE.MeshBasicMaterial({ color: 0x330000 });
            const yellowMat = new THREE.MeshBasicMaterial({ color: 0x332200 });
            const greenMat = new THREE.MeshBasicMaterial({ color: 0x003300 });
            const red = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), redMat); red.position.set(0, 4.55, 0.18);
            const yellow = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), yellowMat); yellow.position.set(0, 4.2, 0.18);
            const green = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), greenMat); green.position.set(0, 3.85, 0.18);
            tlGroup.add(pole, box, red, yellow, green); group.add(tlGroup);
            trafficLights.push({ redMat, yellowMat, greenMat, isEW });
        });
    }

    return { lamps, trafficLights };
}

function addTexturedBuilding(group, colliders, x, z, w, h, d, color) {
    const tex = getCachedBuildingTex(color);
    const mesh = new THREE.Mesh(unitBoxGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.4 }));
    mesh.scale.set(w, h, d);
    mesh.position.set(x, h / 2, z); group.add(mesh); colliders.push(new THREE.Box3().setFromObject(mesh));
}

function addVilla(group, colliders, x, z, w, h, d, wallColor, roofColor) {
    addBox(group, colliders, x, z, w, h, d, wallColor);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), new THREE.MeshStandardMaterial({ color: roofColor }));
    roof.position.set(x, h + h * 0.27, z); roof.rotation.y = Math.PI / 4; group.add(roof);
}

function addBox(group, colliders, x, z, w, h, d, color) {
    const mesh = new THREE.Mesh(unitBoxGeo, new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
    mesh.scale.set(w, h, d);
    mesh.position.set(x, h / 2, z); group.add(mesh); colliders.push(new THREE.Box3().setFromObject(mesh));
}

function addFastTree(group, x, z, type, scale = 1.0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.set(scale, scale, scale);
    const t = new THREE.Mesh(type === 3 ? palmTrunkGeo : pineTrunkGeo, trunkMat); t.position.y = type === 3 ? 2.4 : 1.5;
    const c = new THREE.Mesh(type === 3 ? palmCrownGeo : (type === 1 ? pineCrownGeo : oakCrownGeo), type === 3 ? palmMat : (type === 1 ? pineMat : oakMat));
    c.position.y = type === 3 ? 5.0 : (type === 1 ? 5.5 : 4.0);
    g.add(t, c); group.add(g);
}
