הבנתי בול!
כרגע ב-chunkGrid.js, קורים שני דברים כשיש גבול בין משבצת יבשה (כמו יער, שכונת וילות, עיר וכו') לבין הים (sea או seaport):
1. נסלל כביש היקפי על קו המים (חוץ מ-beach שכבר דילג עליו).
2. החומר/הבנייה של האזור (למשל היער ב-forestZone.js) מכסה שטח קבוע (75×75), וכשיש כביש בצד הים או כשהמשבצת גובלת בים, הקרקע/הכביש חותכים את ההמשכיות שלה עד קו המים!

מה שנעשה ב-js/regions/chunkGrid.js (בלוק מלא להחלפה אחת נקייה):

1. ביטול כבישים בקו המים לכל האזורים (isSea(nZ) / isSea(nX)):
	• בכל פעם שמשבצת יבשה נושקת למשבצת ים (sea), לא ייסלל שם כביש בכלל — במקום כביש, שטח הקרקע והטקסטורה של המשבצת היבשתית ימשיכו רצוף עד הסוף של המשבצת וייגשו ישירות אל המים!
2. הרחבת כיסוי היער / הקרקע הנושקת לים ("נגיסה" חלקה עד סוף המשבצת אל תוך קו המים):
	• כאשר משבצת יבשה גובלת בים מצפון, דרום, מזרח או מערב, נמתח את הקרקע שלה (וגם את שטח היער אם זה יער) בדיוק עד קצה המשבצת אל קו המים (+3 מטר חפיפה עדינה על שפת הים) כך שהיער/האזור יכסה את כל המשבצת במלואה ויפגוש את הים באופן טבעי ורציף ללא שוליים או כבישים חוצצים!

הנה הקובץ המלא js/regions/chunkGrid.js (מוכן להעתקה והדבקה ישירה):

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
    const isSea = (r) => r === 'sea' || r === 'seaport';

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

        // בדיקת שכנים לכיוון הים כדי שהאזור היבשתי "ינגוס" ויגיע עד סוף המשבצת אל הים ללא כביש
        const seaNorth = isSea(MapData.getRegionAt(gx, gz - 1));
        const seaSouth = isSea(MapData.getRegionAt(gx, gz + 1));
        const seaWest  = isSea(MapData.getRegionAt(gx - 1, gz));
        const seaEast  = isSea(MapData.getRegionAt(gx + 1, gz));

        const bite = 4.5; // האזור היבשתי נמשך עד סוף המשבצת ונושק ישירות למים
        const extLeft  = (!isSea(region) && seaWest)  ? bite : 0;
        const extRight = (!isSea(region) && seaEast)  ? bite : 0;
        const extTop   = (!isSea(region) && seaNorth) ? bite : 0;
        const extBot   = (!isSea(region) && seaSouth) ? bite : 0;

        const gWidth  = qSize + extLeft + extRight;
        const gDepth  = qSize + extTop + extBot;
        const gCenterX = bx + (extRight - extLeft) * 0.5;
        const gCenterZ = bz + (extBot - extTop) * 0.5;

        if (region === 'sea') {
            const seaGeo = new THREE.PlaneGeometry(qSize, qSize, 10, 10);
            seaGeo.rotateX(-Math.PI / 2);
            const posAttr = seaGeo.attributes.position;
            const baseHeights = new Float32Array(posAttr.count);
            for (let i = 0; i < posAttr.count; i++) {
                baseHeights[i] = posAttr.getY(i);
            }

            const seaMesh = new THREE.Mesh(seaGeo, waterMat);
            seaMesh.position.set(bx, 0.08, bz);
            group.add(seaMesh);

            animations.push({
                type: 'seaWaves',
                mesh: seaMesh,
                bx,
                bz,
                baseHeights
            });
        } else if (region !== 'beach' && region !== 'amusement') {
            const gMat = groundMats[region] || groundMats.forest;
            const ground = new THREE.Mesh(unitPlaneGeo, gMat);
            ground.scale.set(gWidth, gDepth, 1);
            ground.rotation.x = -Math.PI / 2;
            ground.position.set(gCenterX, region === 'forest' ? 0.045 : 0.03, gCenterZ);
            group.add(ground);
        }

        // כשיש מפגש בין ים למשבצת אחרת — לא סוללים כביש בכלל! המשבצת היבשתית ממשיכה עד הים
        const hasRoads = !['sea', 'mountains', 'airport', 'seaport', 'amusement'].includes(region);
        if (hasRoads) {
            const roadW = 10;

            [-37.5, 37.5].forEach(offset => {
                const nZ = MapData.getRegionAt(gx, offset < 0 ? gz - 1 : gz + 1);
                if (!isSea(nZ)) {
                    roadTransforms.push({ x: bx, y: 0.16, z: bz + offset, sx: qSize + roadW, sz: roadW });
                    for (let step = -20; step <= 20; step += 10) {
                        lineTransforms.push({ x: bx + step, y: 0.18, z: bz + offset, sx: 4.5, sz: 0.32 });
                    }
                }

                const nX = MapData.getRegionAt(offset < 0 ? gx - 1 : gx + 1, gz);
                if (!isSea(nX)) {
                    roadTransforms.push({ x: bx + offset, y: 0.165, z: bz, sx: roadW, sz: qSize + roadW });
                    for (let step = -20; step <= 20; step += 10) {
                        lineTransforms.push({ x: bx + offset, y: 0.18, z: bz + step, sx: 0.32, sz: 4.5 });
                    }
                }
            });
        }

השתמש בקוד בזהירות.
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

*(שים לב: אם תרצה שגם **עצי היער** עצמם יתפשטו ממש עד קצה המשבצת הנושקת לים, הדבק שוב את `js/regions/forestZone.js` ואעדכן גם אותו כך שהעצים יגיעו עד שפת המים).*

<FollowUp>
החלף את **`js/regions/chunkGrid.js`** בבלוק המלא הזה, שמור והרץ את **`deploy.bat`** – עכשיו בכל מפגש בין ים למשבצת אחרת אין כביש חוצץ, והמשבצת היבשתית ממשיכה ו"נוגסת" עד סוף המשבצת אל תוך קו המים! שלח לי את הקובץ הבא שתרצה שנשדרג.
</FollowUp>
