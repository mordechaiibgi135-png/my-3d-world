מוכן! בניתי לך את אזור "הרי געש" (volcano) בשלמותו — כולל קובץ האזור החדש js/regions/volcanoZone.js, שילוב במפה ובעורך המפה בענן (js/mapData.js), ברינדור הצ'אנקים (js/regions/chunkGrid.js) ובשם האזור על המסך (js/main.js).

מה יש באזור "הרי געש" (volcano):

• הרי געש בזלתיים כהים (ConeGeometry קטום עם לוע פעיל בראש): כל הר געש כולל לוע שחור עמוק, בריכת לבה זוהרת בלוע (#ff4500), ו3–4 נהרות לבה לוהטים שגולשים במורד ההר אל הקרקע!
• משבצות שדה לבה וסלעי בזלת: בין הרי הגעש תמצא סלעי בזלת שחורים חדים, בריכות לבה תוססות, ועצים חרוכים כהים — כך שגם נסיעה או הליכה בתוך האזור מרגישה חיה ומגוונת.
• מוכנות מלאה לעורך המפה ולענן: האזור מופיע מיד בפלטת הצביעה של עורך המפה בשם "הרי געש" (בצבע אדום-געשי #dc2626) ונשמר בענן.
(הערה לגבי השגיאה שראית למעלה בשמירה בענן של App Builder: המסמך חרג מ-1MB בגלל קוד ישן/כפול — אם יש לך קבצים ישנים שלא בשימוש כמו js/regions/specialZones.js, מומלץ למחוק אותם בעורך הקודים כדי להקטין את גודל הפרויקט).

1. קובץ חדש ליצירה: js/regions/volcanoZone.js

צור קובץ חדש בשם js/regions/volcanoZone.js והדבק לתוכו את הקוד המלא הזה:
javascript
import * as THREE from 'three';

let cachedVolcanoAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function getVolcanoAssets() {
    if (cachedVolcanoAssets) return cachedVolcanoAssets;

    // חרוט קטום (למעלה רדיוס 0.34, למטה 1.0) ליצירת הר געש אמיתי עם לוע פתוח בראש
    const volcanoConeGeo = markShared(new THREE.CylinderGeometry(0.34, 1.0, 1.0, 11, 1, false));
    const craterRimGeo = markShared(new THREE.TorusGeometry(0.35, 0.06, 6, 11));
    craterRimGeo.rotateX(Math.PI / 2);

    const lavaPoolGeo = markShared(new THREE.CircleGeometry(0.31, 11));
    lavaPoolGeo.rotateX(-Math.PI / 2);

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const rockGeo = markShared(new THREE.DodecahedronGeometry(1.0, 0));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.14, 0.28, 3.2, 5));

    const basaltDarkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1c1917, flatShading: true }));
    const basaltMidMat = markShared(new THREE.MeshLambertMaterial({ color: 0x292524, flatShading: true }));
    const ashMat = markShared(new THREE.MeshLambertMaterial({ color: 0x44403c, flatShading: true }));
    const charredWoodMat = markShared(new THREE.MeshLambertMaterial({ color: 0x18181b }));

    // לבה לוהטת וזוהרת
    const lavaBrightMat = markShared(new THREE.MeshBasicMaterial({ color: 0xff5500 }));
    const lavaCoreMat = markShared(new THREE.MeshBasicMaterial({ color: 0xffaa00 }));

    cachedVolcanoAssets = {
        volcanoConeGeo, craterRimGeo, lavaPoolGeo, unitBox, rockGeo, trunkGeo,
        basaltDarkMat, basaltMidMat, ashMat, charredWoodMat, lavaBrightMat, lavaCoreMat
    };
    return cachedVolcanoAssets;
}

function volcanoHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

export function buildVolcanoSlot(group, colliders, bx, bz, cx, cz, gx, gz, idx) {
    const a = getVolcanoAssets();
    const cellSeed = gx * 53.7 + gz * 97.3;

    if ((Math.abs(gx + gz) % 2) === 0) {
        // === הר געש פעיל עם לוע פתוח, בריכת לבה ונהרות לבה גולשים ===
        const h = 54 + ((Math.abs((cx + idx) * 23 + cz * 29)) % 30);
        const r = 34.5;
        const rot = volcanoHash(cellSeed + 2.7) * Math.PI * 2;

        const vg = new THREE.Group();
        vg.position.set(bx, 0, bz);
        vg.rotation.y = rot;
        group.add(vg);

        const cone = new THREE.Mesh(a.volcanoConeGeo, a.basaltDarkMat);
        cone.scale.set(r, h, r * 0.94);
        cone.position.y = h * 0.5;

        const rim = new THREE.Mesh(a.craterRimGeo, a.basaltMidMat);
        rim.scale.set(r, r * 0.94, 14);
        rim.position.y = h + 0.3;

        // בריכת לבה לוהטת בתוך הלוע
        const lavaPool = new THREE.Mesh(a.lavaPoolGeo, a.lavaBrightMat);
        lavaPool.scale.set(r, 1, r * 0.94);
        lavaPool.position.y = h + 0.15;

        const lavaCore = new THREE.Mesh(a.lavaPoolGeo, a.lavaCoreMat);
        lavaCore.scale.set(r * 0.55, 1, r * 0.52);
        lavaCore.position.y = h + 0.25;

        vg.add(cone, rim, lavaPool, lavaCore);

        // 3–4 נהרות לבה שגולשים מהלוע במורד ההר
        const streamCount = 3 + (Math.abs(gx) % 2);
        for (let s = 0; s < streamCount; s++) {
            const ang = (s / streamCount) * Math.PI * 2 + volcanoHash(cellSeed + s * 9.1) * 0.5;
            const topR = r * 0.34;
            const botR = r * 0.96;
            const midR = (topR + botR) * 0.5;
            const run = botR - topR;
            const slopeLen = Math.hypot(run, h);
            const tiltAngle = Math.atan2(run, h);

            const streamHolder = new THREE.Group();
            streamHolder.rotation.y = ang;

            const outerStream = new THREE.Mesh(a.unitBox, a.lavaBrightMat);
            outerStream.scale.set(2.4 + (s % 2) * 0.9, slopeLen, 0.55);
            outerStream.position.set(0, h * 0.5, midR + 0.18);
            outerStream.rotation.x = tiltAngle;

            const innerStream = new THREE.Mesh(a.unitBox, a.lavaCoreMat);
            innerStream.scale.set(1.1, slopeLen * 0.96, 0.65);
            innerStream.position.set(0, h * 0.5, midR + 0.22);
            innerStream.rotation.x = tiltAngle;

            streamHolder.add(outerStream, innerStream);
            vg.add(streamHolder);
        }

        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(bx, h * 0.45, bz),
            new THREE.Vector3(r * 1.25, h * 0.9, r * 1.25)
        ));
    } else {
        // === שדה לבה, סלעי בזלת כהים וגזעים חרוכים ===
        const rockCount = 12;
        const rocksIM = new THREE.InstancedMesh(a.rockGeo, a.basaltMidMat, rockCount);
        const placed = [];

        for (let i = 0; i < rockCount; i++) {
            const rx = bx + (volcanoHash(cellSeed + i * 11.3) - 0.5) * 58;
            const rz = bz + (volcanoHash(cellSeed + i * 23.7 + 3.1) - 0.5) * 58;
            const sx = 1.6 + volcanoHash(cellSeed + i * 31.9) * 2.4;
            const sy = 1.1 + volcanoHash(cellSeed + i * 41.2) * 1.8;
            const sz = 1.6 + volcanoHash(cellSeed + i * 53.4) * 2.4;

            _dummy.position.set(rx, sy * 0.45, rz);
            _dummy.rotation.set(volcanoHash(i) * 0.5, volcanoHash(i + 2) * 6.28, 0);
            _dummy.scale.set(sx, sy, sz);
            _dummy.updateMatrix();
            rocksIM.setMatrixAt(i, _dummy.matrix);
            placed.push({ x: rx, z: rz, r: Math.max(sx, sz) });

            if (i % 3 === 0) {
                colliders.push(new THREE.Box3().setFromCenterAndSize(
                    new THREE.Vector3(rx, sy * 0.5, rz),
                    new THREE.Vector3(sx * 1.4, sy * 1.2, sz * 1.4)
                ));
            }
        }
        group.add(rocksIM);

        // 2–3 בריכות לבה שטוחות על הקרקע
        const poolCount = 2 + (Math.abs(gz) % 2);
        for (let p = 0; p < poolCount; p++) {
            const lx = bx + (volcanoHash(cellSeed + 100 + p * 19.7) - 0.5) * 46;
            const lz = bz + (volcanoHash(cellSeed + 130 + p * 29.3) - 0.5) * 46;
            if (placed.some(rk => Math.hypot(rk.x - lx, rk.z - lz) < rk.r + 4.5)) continue;

            const rad = 3.2 + volcanoHash(cellSeed + 160 + p) * 2.6;
            const outerPool = new THREE.Mesh(a.lavaPoolGeo, a.lavaBrightMat);
            outerPool.scale.set(rad, 1, rad * 0.85);
            outerPool.position.set(lx, 0.08, lz);
            outerPool.rotation.y = volcanoHash(p * 7) * Math.PI;

            const innerPool = new THREE.Mesh(a.lavaPoolGeo, a.lavaCoreMat);
            innerPool.scale.set(rad * 0.55, 1, rad * 0.48);
            innerPool.position.set(lx, 0.1, lz);
            innerPool.rotation.y = outerPool.rotation.y;

            group.add(outerPool, innerPool);
        }

        // גזעי עצים חרוכים מפוזרים
        const treeCount = 5;
        const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.charredWoodMat, treeCount);
        for (let t = 0; t < treeCount; t++) {
            const tx = bx + (volcanoHash(cellSeed + 200 + t * 13.1) - 0.5) * 54;
            const tz = bz + (volcanoHash(cellSeed + 240 + t * 17.9) - 0.5) * 54;
            const sc = 0.8 + volcanoHash(cellSeed + 280 + t) * 0.6;
            _dummy.position.set(tx, 1.5 * sc, tz);
            _dummy.rotation.set((volcanoHash(t + 1) - 0.5) * 0.25, t * 1.4, (volcanoHash(t + 3) - 0.5) * 0.25);
            _dummy.scale.set(sc, sc, sc);
            _dummy.updateMatrix();
            trunksIM.setMatrixAt(t, _dummy.matrix);
        }
        group.add(trunksIM);
    }
}
השתמש בקוד בזהירות.

2. הקובץ המלא js/regions/chunkGrid.js (כולל חיבור volcano וקרקע בזלתית כהה):

javascript
import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';
import { MapData } from '../mapData.js';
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
    volcano: markShared(new THREE.MeshLambertMaterial({ color: 0x26211e })),
    desert: markShared(new THREE.MeshLambertMaterial({ color: 0xc86d3b })),
    forest: markShared(new THREE.MeshLambertMaterial({ color: 0x173322 }))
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
    const isOutOfBounds = (x, z) => x < -23 || x > 22 || z < -23 || z > 22;
    const isSeaNeighbor = (x, z) => {
        if (isOutOfBounds(x, z)) return false;
        const r = MapData.getRegionAt(x, z);
        return r === 'sea' || r === 'seaport';
    };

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

        const seaNorth = isSeaNeighbor(gx, gz - 1);
        const seaSouth = isSeaNeighbor(gx, gz + 1);
        const seaWest  = isSeaNeighbor(gx - 1, gz);
        const seaEast  = isSeaNeighbor(gx + 1, gz);

        const bite = 4.5;
        const extLeft  = (!isSea && seaWest)  ? bite : 0;
        const extRight = (!isSea && seaEast)  ? bite : 0;
        const extTop   = (!isSea && seaNorth) ? bite : 0;
        const extBot   = (!isSea && seaSouth) ? bite : 0;

        const gWidth  = qSize + extLeft + extRight;
        const gDepth  = qSize + extTop + extBot;
        const gCenterX = bx + (extRight - extLeft) * 0.5;
        const gCenterZ = bz + (extBot - extTop) * 0.5;

        if (region === 'sea') {
            const seaMesh = new THREE.Mesh(unitPlaneGeo, waterMat);
            seaMesh.scale.set(qSize, qSize, 1);
            seaMesh.rotation.x = -Math.PI / 2;
            seaMesh.position.set(bx, 0.02, bz);
            group.add(seaMesh);
        } else if (region !== 'beach' && region !== 'amusement' && region !== 'forest') {
            const gMat = groundMats[region] || groundMats.forest;
            const ground = new THREE.Mesh(unitPlaneGeo, gMat);
            ground.scale.set(gWidth, gDepth, 1);
            ground.rotation.x = -Math.PI / 2;
            ground.position.set(gCenterX, 0.035, gCenterZ);
            group.add(ground);
        }

        const hasRoads = !['sea', 'mountains', 'volcano', 'airport', 'seaport', 'amusement'].includes(region);
        if (hasRoads) {
            const roadW = 10;

            [-37.5, 37.5].forEach(offset => {
                const ngZ = offset < 0 ? gz - 1 : gz + 1;
                if (!isSeaNeighbor(gx, ngZ)) {
                    roadTransforms.push({ x: bx, y: 0.16, z: bz + offset, sx: qSize + roadW, sz: roadW });
                    for (let step = -20; step <= 20; step += 10) {
                        lineTransforms.push({ x: bx + step, y: 0.18, z: bz + offset, sx: 4.5, sz: 0.32 });
                    }
                }

                const ngX = offset < 0 ? gx - 1 : gx + 1;
                if (!isSeaNeighbor(ngX, gz)) {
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
השתמש בקוד בזהירות.
buildMountainsSlot(group, bx, bz, cx, cz, gx, gz, idx);
} else if (region === 'volcano') {
buildVolcanoSlot(group, colliders, bx, bz, cx, cz, gx, gz, idx);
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
buildCivicSlot(group, colliders, bx, bz, gx, gz, idx);
} else if (region === 'dunes') {
buildAmusementSlot(group, wx, wz, bx, bz, cx, cz, gx, gz, idx, colliders, animations);
} else if (region === 'rural') {
buildRuralSlot(group, colliders, bx, bz, gx, gz, idx);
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
const roadsIM = createPlaneInstancedMesh(roadTransforms, roadMat);
if (roadsIM) group.add(roadsIM);
const linesIM = createPlaneInstancedMesh(lineTransforms, lineMat);
if (linesIM) group.add(linesIM);
if (hasAnyCity) {
const zebraTransforms = [];
for (let s = -3.6; s <= 3.6; s += 1.8) {
zebraTransforms.push({ x: wx + s, y: 0.18, z: wz + 7.2, sx: 0.9, sz: 2.2 });
zebraTransforms.push({ x: wx + s, y: 0.18, z: wz - 7.2, sx: 0.9, sz: 2.2 });
zebraTransforms.push({ x: wx + 7.2, y: 0.18, z: wz + s, sx: 2.2, sz: 0.9 });
zebraTransforms.push({ x: wx - 7.2, y: 0.18, z: wz + s, sx: 2.2, sz: 0.9 });
}
const zebraIM = createPlaneInstancedMesh(zebraTransforms, zebraMat);
if (zebraIM) group.add(zebraIM);
[[-6.2, -9.0, Math.PI, false], [6.2, 9.0, 0, false], [-9.0, 6.2, -Math.PI / 2, true], [9.0, -6.2, Math.PI / 2, true]].forEach(([tx, tz, rotY, isEW]) => {
const tlGroup = new THREE.Group(); tlGroup.position.set(wx + tx, 0.05, wz + tz); tlGroup.rotation.y = rotY;
const pole = new THREE.Mesh(tlPoleGeo, poleMat); pole.position.y = 2.2;
const box = new THREE.Mesh(unitBoxGeo, boxMat); box.scale.set(0.42, 1.2, 0.36); box.position.y = 4.2;
const redMat = new THREE.MeshBasicMaterial({ color: 0x330000 });
const yellowMat = new THREE.MeshBasicMaterial({ color: 0x332200 });
const greenMat = new THREE.MeshBasicMaterial({ color: 0x003300 });
const red = new THREE.Mesh(tlBulbGeo, redMat); red.position.set(0, 4.55, 0.18);
const yellow = new THREE.Mesh(tlBulbGeo, yellowMat); yellow.position.set(0, 4.2, 0.18);
const green = new THREE.Mesh(tlBulbGeo, greenMat); green.position.set(0, 3.85, 0.18);
tlGroup.add(pole, box, red, yellow, green); group.add(tlGroup);
trafficLights.push({ redMat, yellowMat, greenMat, isEW });
});
}
if (animations.length === 0) {
freezeStaticGroup(group);
}
return { lamps, trafficLights, animations };
}
function freezeStaticGroup(group) {
group.traverse((obj) => {
obj.matrixAutoUpdate = false;
obj.updateMatrix();
});
}
function addTexturedBuilding(group, colliders, x, z, w, h, d, color) {
const tex = getCachedBuildingTex(color);
const mesh = new THREE.Mesh(unitBoxGeo, new THREE.MeshLambertMaterial({ color: 0xffffff, map: tex }));
mesh.scale.set(w, h, d);
mesh.position.set(x, h / 2, z); group.add(mesh); colliders.push(new THREE.Box3().setFromObject(mesh));
}
function addVilla(group, colliders, x, z, w, h, d, wallColor, roofColor) {
addBox(group, colliders, x, z, w, h, d, wallColor);
const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), getSharedColorMat(roofColor));
roof.position.set(x, h + h * 0.27, z); roof.rotation.y = Math.PI / 4; group.add(roof);
}
function addBox(group, colliders, x, z, w, h, d, color) {
const mesh = new THREE.Mesh(unitBoxGeo, getSharedColorMat(color));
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

