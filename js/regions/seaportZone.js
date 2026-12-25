import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedSeaportAssets = null;
const _spDummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createPortConcreteTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 600; i++) {
        const px = (i * 89) % size;
        const py = (i * 157) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
        ctx.fillRect(px, py, 3, 3);
    }

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, size - 4, size - 4);

    for (let y = 0; y < size; y += 32) {
        ctx.fillStyle = (y / 32) % 2 === 0 ? '#eab308' : '#1e293b';
        ctx.fillRect(size - 16, y, 16, 32);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 4);
    return tex;
}

function createPortContainerTex(hex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, 128, 64);

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let x = 6; x < 122; x += 5) ctx.fillRect(x, 4, 2, 56);

    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 124, 60);
    return new THREE.CanvasTexture(c);
}

function getSeaportAssets() {
    if (cachedSeaportAssets) return cachedSeaportAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));
    const bowGeo = markShared(new THREE.ConeGeometry(1, 1, 4));
    bowGeo.rotateY(Math.PI / 4);

    const dockMat = markShared(new THREE.MeshStandardMaterial({ map: createPortConcreteTex(), roughness: 0.85 }));
    const craneRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.3 }));
    const craneYellowMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.3 }));
    const steelDarkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.5 }));
    const hullDarkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 }));
    const hullRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.6 }));
    const deckMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 }));
    const bridgeWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
    const bridgeGlassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b556e, roughness: 0.2, metalness: 0.5 }));
    const warehouseMat = markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.75 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 }));

    const containerMats = ['#b91c1c', '#1d4ed8', '#d97706', '#15803d', '#c2410c'].map(
        col => markShared(new THREE.MeshStandardMaterial({ map: createPortContainerTex(col), roughness: 0.6, metalness: 0.2 }))
    );

    cachedSeaportAssets = {
        unitBox, unitPlane, cylGeo, bowGeo, dockMat, craneRedMat, craneYellowMat, steelDarkMat,
        hullDarkMat, hullRedMat, deckMat, bridgeWhiteMat, bridgeGlassMat,
        warehouseMat, roofSlateMat, containerMats
    };
    return cachedSeaportAssets;
}
function addPortBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addGantryCrane(group, x, z, mainMat, a) {
    const cg = new THREE.Group();
    cg.position.set(x, 2.4, z);

    [[-4.5, -5.5], [4.5, -5.5], [-4.5, 5.5], [4.5, 5.5]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(a.unitBox, mainMat);
        leg.scale.set(1.1, 24, 1.1);
        leg.position.set(lx, 12, lz);
        cg.add(leg);
    });

    [-5.5, 5.5].forEach(lz => {
        const tie = new THREE.Mesh(a.unitBox, mainMat);
        tie.scale.set(10.5, 1.0, 0.9);
        tie.position.set(0, 11, lz);
        cg.add(tie);
    });

    const cab = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
    cab.scale.set(2.6, 2.2, 2.4);
    cab.position.set(8.5, 21.5, 0);

    const boom = new THREE.Mesh(a.unitBox, mainMat);
    boom.scale.set(44, 1.6, 3.2);
    boom.position.set(13, 24.5, 0);

    const trolley = new THREE.Mesh(a.unitBox, a.steelDarkMat);
    trolley.scale.set(3.2, 1.1, 2.8);
    trolley.position.set(22, 23.2, 0);

    const cable = new THREE.Mesh(a.unitBox, a.steelDarkMat);
    cable.scale.set(0.25, 8.5, 0.25);
    cable.position.set(22, 18.8, 0);

    const spreader = new THREE.Mesh(a.unitBox, a.craneYellowMat);
    spreader.scale.set(3.0, 0.6, 6.8);
    spreader.position.set(22, 14.4, 0);

    cg.add(cab, boom, trolley, cable, spreader);
    group.add(cg);
}

function addContainerShip(group, colliders, sx, sz, dirZ, a) {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    if (dirZ < 0) sg.rotation.y = Math.PI;
    group.add(sg);

    const lowerHull = new THREE.Mesh(a.unitBox, a.hullRedMat);
    lowerHull.scale.set(19, 2.6, 86);
    lowerHull.position.set(0, 1.3, 0);

    const upperHull = new THREE.Mesh(a.unitBox, a.hullDarkMat);
    upperHull.scale.set(20, 4.4, 88);
    upperHull.position.set(0, 4.6, 0);

    const deck = new THREE.Mesh(a.unitBox, a.deckMat);
    deck.scale.set(19.2, 0.4, 86);
    deck.position.set(0, 6.9, 0);

    const bowLower = new THREE.Mesh(a.bowGeo, a.hullRedMat);
    bowLower.scale.set(13.5, 2.6, 13.5);
    bowLower.position.set(0, 1.3, 44);

    const bowUpper = new THREE.Mesh(a.bowGeo, a.hullDarkMat);
    bowUpper.scale.set(14.2, 4.4, 14.2);
    bowUpper.position.set(0, 4.6, 45);

    const bridge1 = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
    bridge1.scale.set(15, 6.5, 11);
    bridge1.position.set(0, 10.2, -33);

    const bridgeTop = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
    bridgeTop.scale.set(18, 2.6, 7);
    bridgeTop.position.set(0, 14.6, -32);

    const bridgeWin = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
    bridgeWin.scale.set(18.2, 1.1, 7.2);
    bridgeWin.position.set(0, 14.8, -32);

    const funnel = new THREE.Mesh(a.cylGeo, a.craneRedMat);
    funnel.scale.set(1.6, 4.5, 2.4);
    funnel.position.set(0, 15.5, -37.5);

    sg.add(lowerHull, upperHull, deck, bowLower, bowUpper, bridge1, bridgeTop, bridgeWin, funnel);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(sx, 5, sz), new THREE.Vector3(21, 10, 96)));

    let idx = 0;
    for (let zOff = -20; zOff <= 30; zOff += 8.2) {
        for (let xOff = -6.2; xOff <= 6.2; xOff += 3.1) {
            const tiers = 2 + ((Math.abs(Math.round(xOff + zOff))) % 3);
            for (let t = 0; t < tiers; t++) {
                const cMesh = new THREE.Mesh(a.unitBox, a.containerMats[(idx + t) % a.containerMats.length]);
                cMesh.scale.set(2.8, 2.5, 7.4);
                cMesh.position.set(xOff, 8.3 + t * 2.55, zOff);
                sg.add(cMesh);
            }
            idx++;
        }
    }
}
function addTugboat(group, colliders, tx, tz, rotY, a) {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);
    tg.rotation.y = rotY;
    group.add(tg);

    const hull = new THREE.Mesh(a.unitBox, a.hullDarkMat);
    hull.scale.set(6.5, 2.4, 16);
    hull.position.set(0, 1.2, 0);

    const bow = new THREE.Mesh(a.bowGeo, a.hullDarkMat);
    bow.scale.set(4.6, 2.4, 4.6);
    bow.position.set(0, 1.2, 8);

    const cabin = new THREE.Mesh(a.unitBox, a.bridgeWhiteMat);
    cabin.scale.set(4.4, 3.2, 5.5);
    cabin.position.set(0, 3.8, -1);

    const glass = new THREE.Mesh(a.unitBox, a.bridgeGlassMat);
    glass.scale.set(4.6, 1.1, 5.7);
    glass.position.set(0, 4.5, -1);

    const stack = new THREE.Mesh(a.cylGeo, a.craneYellowMat);
    stack.scale.set(0.6, 2.2, 0.6);
    stack.position.set(0, 4.2, -5.2);

    tg.add(hull, bow, cabin, glass, stack);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(tx, 2, tz), new THREE.Vector3(8, 4, 18)));
}

function addPortControlTower(group, colliders, x, z, a) {
    addPortBox(group, colliders, a.unitBox, x, 11, z, 7.5, 18, 7.5, a.warehouseMat, true);
    addPortBox(group, colliders, a.unitBox, x, 21.8, z, 10.5, 3.6, 10.5, a.bridgeGlassMat, false);
    addPortBox(group, colliders, a.unitBox, x, 24.0, z, 11.2, 0.8, 11.2, a.roofSlateMat, false);
}

function addDockContainerRows(group, colliders, startX, startZ, rowsX, rowsZ, seed, a) {
    for (let ix = 0; ix < rowsX; ix++) {
        for (let iz = 0; iz < rowsZ; iz++) {
            const cx = startX + ix * 3.4;
            const cz = startZ + iz * 8.2;
            const tiers = 2 + ((ix + iz + seed) % 3);
            for (let t = 0; t < tiers; t++) {
                const mat = a.containerMats[(ix * 2 + iz + t + seed) % a.containerMats.length];
                addPortBox(group, colliders, a.unitBox, cx, 2.4 + 1.3 + t * 2.6, cz, 2.9, 2.6, 7.4, mat, t === 0);
            }
        }
    }
}
export function buildSeaportChunk(group, colliders, wx, wz, cx, cz, waterMat) {
    const a = getSeaportAssets();

    // בודק אם הצ'אנק הזה גובל בים הפתוח (בצד ימין +X או בצד שמאל -X)
    const gx = cx * 2;
    const gz = cz * 2;
    const seaOnEast = MapData.getRegionAt(gx + 2, gz) === 'sea';
    const seaOnWest = MapData.getRegionAt(gx - 2, gz) === 'sea';
    const isWaterfront = seaOnEast || seaOnWest;

    if (!isWaterfront) {
        // === צ'אנק נמל יבשתי פנימי: רציף בטון אחיד ומלא (150x150) ללא "שיני מזלג" של מים! ===
        addPortBox(group, colliders, a.unitBox, wx, 1.2, wz, 150, 2.4, 150, a.dockMat, true);

        // מחסן מכס ולוגיסטיקה גדול + מגדל פיקוח + מסוף מכולות מסודר
        addPortBox(group, colliders, a.unitBox, wx - 38, 8.4, wz - 26, 32, 12, 56, a.warehouseMat, true);
        addPortBox(group, colliders, a.unitBox, wx - 38, 14.7, wz - 26, 32.8, 0.6, 56.8, a.roofSlateMat, false);

        addPortControlTower(group, colliders, wx - 36, wz + 38, a);

        addDockContainerRows(group, colliders, wx + 6, wz - 58, 14, 6, cx + cz, a);
        addDockContainerRows(group, colliders, wx + 6, wz + 12, 14, 6, cx * 2 + 1, a);
        return;
    }

    // === צ'אנק חזית הים (קו המים): רציף ארוך + מנופי גשר + אוניות ענקיות במים הפתוחים ===
    const dir = seaOnWest ? -1 : 1; // +1 כשהים במזרח (+X), -1 כשהים במערב (-X)

    const water = new THREE.Mesh(a.unitPlane, waterMat);
    water.scale.set(150, 150, 1);
    water.rotation.x = -Math.PI / 2;
    water.position.set(wx, 0.02, wz);
    group.add(water);

    const dockCenter = wx - dir * 42;
    const edgeX = wx - dir * 9;
    addPortBox(group, colliders, a.unitBox, dockCenter, 1.2, wz, 66, 2.4, 150, a.dockMat, true);

    const bollardIM = new THREE.InstancedMesh(a.cylGeo, a.steelDarkMat, 10);
    for (let i = 0; i < 10; i++) {
        _spDummy.position.set(edgeX - dir * 1.2, 2.8, wz - 67.5 + i * 15);
        _spDummy.scale.set(0.45, 0.8, 0.45);
        _spDummy.updateMatrix();
        bollardIM.setMatrixAt(i, _spDummy.matrix);
    }
    group.add(bollardIM);

    const craneX = edgeX - dir * 7;
    addGantryCrane(group, craneX, wz - 32, a.craneRedMat, a);
    addGantryCrane(group, craneX, wz + 28, a.craneYellowMat, a);

    // אוניית מכולות ענקית עוגנת במים הפתוחים לצד הרציף
    addContainerShip(group, colliders, edgeX + dir * 17, wz, dir, a);

    const contStartX = seaOnWest ? wx + 22 : wx - 64;
    addDockContainerRows(group, colliders, contStartX, wz - 55, 6, 5, cx, a);
    addDockContainerRows(group, colliders, contStartX, wz + 15, 6, 5, cz + 2, a);
}
