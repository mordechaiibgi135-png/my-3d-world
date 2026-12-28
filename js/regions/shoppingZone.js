import * as THREE from 'three';
import { getShopAssets } from './shoppingAssets.js';

const _dummy = new THREE.Object3D();

function addPart(parent, geo, mat, x, y, z, w, h, d, rx = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    parent.add(m);
    return m;
}

function addStorefrontBuilding(group, colliders, cfg, a) {
    const { x, z, rotY, w, h, d, wallMat, awningMat, signMat, isAnchor } = cfg;
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    // גוף המבנה הראשי וגג עם מסגרת עליונה
    addPart(sg, a.unitBox, wallMat, 0, h * 0.5, 0, w, h, d);
    addPart(sg, a.unitBox, a.frameMat, 0, h + 0.25, 0, w + 0.5, 0.5, d + 0.5);
    addPart(sg, a.unitBox, a.roofMat, 0, h + 0.55, 0, w - 0.6, 0.2, d - 0.6);

    // ויטרינות זכוכית רחבות ומסגרות בחזית (+Z)
    const fz = d * 0.5 + 0.04;
    const bays = isAnchor ? 3 : 2;
    const bayW = (w - 2.4) / bays;
    for (let i = 0; i < bays; i++) {
        const bx = -w * 0.5 + 1.2 + bayW * (i + 0.5);
        addPart(sg, a.unitBox, a.frameMat, bx, 1.9, fz, bayW - 0.5, 3.4, 0.16);
        addPart(sg, a.unitBox, a.glassMat, bx, 1.9, fz + 0.05, bayW - 0.9, 3.0, 0.1);
    }

    // סוכך בולט ושלט תלת-ממדי מעל החזית
    addPart(sg, a.unitBox, awningMat, 0, 3.85, fz + 0.85, w - 0.8, 0.18, 1.9, 0.24);
    addPart(sg, a.unitBox, a.frameMat, 0, 4.75, fz + 0.15, Math.min(w * 0.65, 9.5), 1.1, 0.22);
    addPart(sg, a.unitPlane, signMat, 0, 4.75, fz + 0.28, Math.min(w * 0.65, 9.5) - 0.3, 0.85, 1);

    // קומה שנייה מדורגת לבניין העוגן הגדול
    if (isAnchor) {
        const h2 = 4.2, w2 = w * 0.68, d2 = d * 0.72;
        addPart(sg, a.unitBox, a.sandWallMat, 0, h + h2 * 0.5 + 0.5, -1.0, w2, h2, d2);
        addPart(sg, a.unitBox, a.frameMat, 0, h + h2 + 0.7, -1.0, w2 + 0.5, 0.45, d2 + 0.5);
        addPart(sg, a.unitBox, a.glassMat, 0, h + 2.3, -1.0 + d2 * 0.5 + 0.05, w2 * 0.72, 2.2, 0.12);
    }

    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (isAnchor ? h + 4.2 : h) * 0.5, z),
        new THREE.Vector3(swap ? d : w, isAnchor ? h + 4.2 : h, swap ? w : d)
    ));
}

function addPromenadeDetails(group, bx, bz, rotY, a, lamps) {
    const pg = new THREE.Group();
    pg.position.set(bx, 0, bz);
    pg.rotation.y = rotY;
    group.add(pg);

    // שדרת מדרחוב מרכזית ומזרקה קטנה במרכז
    addPart(pg, a.unitPlane, a.promenadeStripMat, 0, 0.08, 0, 62, 1, 14, -Math.PI / 2);
    addPart(pg, a.cylGeo, a.frameMat, 0, 0.35, 0, 3.2, 0.7, 3.2);
    addPart(pg, a.cylGeo, a.waterMat, 0, 0.62, 0, 2.7, 0.25, 2.7);
    addPart(pg, a.cylGeo, a.creamWallMat, 0, 1.1, 0, 0.55, 1.4, 0.55);

    // ספסלים ועציצים לאורך המדרחוב
    [-14, 14].forEach(ox => {
        [-4.2, 4.2].forEach(oz => {
            addPart(pg, a.unitBox, a.woodMat, ox, 0.45, oz, 3.2, 0.16, 0.85);
            addPart(pg, a.unitBox, a.frameMat, ox - 1.2, 0.25, oz, 0.2, 0.45, 0.7);
            addPart(pg, a.unitBox, a.frameMat, ox + 1.2, 0.25, oz, 0.2, 0.45, 0.7);
        });
    });

    const treeCoords = [[-22, -4.5], [22, -4.5], [-22, 4.5], [22, 4.5]];
    const potsIM = new THREE.InstancedMesh(a.unitBox, a.frameMat, treeCoords.length);
    const crownsIM = new THREE.InstancedMesh(a.crownGeo, a.foliageMat, treeCoords.length);
    treeCoords.forEach(([tx, tz], i) => {
        _dummy.position.set(tx, 0.45, tz);
        _dummy.scale.set(1.5, 0.9, 1.5);
        _dummy.updateMatrix();
        potsIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(tx, 2.2, tz);
        _dummy.scale.set(0.95, 1.1, 0.95);
        _dummy.updateMatrix();
        crownsIM.setMatrixAt(i, _dummy.matrix);
    });
    pg.add(potsIM, crownsIM);

    [-26, 26].forEach(lx => {
        addPart(pg, a.cylGeo, a.frameMat, lx, 2.8, 0, 0.12, 5.6, 0.12);
        addPart(pg, a.unitBox, a.bulbMat, lx, 5.7, 0, 0.65, 0.22, 0.65);
    });
    if (Array.isArray(lamps) && !lamps.includes(a.bulbMat)) lamps.push(a.bulbMat);
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx, lamps = null) {
    const a = getShopAssets();
    const rotSteps = Math.abs(gx + gz) % 2;
    const rotY = rotSteps * (Math.PI / 2);

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(75, 75, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    addPromenadeDetails(group, bx, bz, rotY, a, lamps);

    // בניין עוגן ראשי בצד אחד + שורת 3 חנויות בוטיק מולו (כולם פונים למדרחוב)
    const anchorCfg = {
        x: 0, z: -17.5, rotY: 0, w: 38, h: 6.4, d: 15,
        wallMat: a.creamWallMat, awningMat: a.awningMats[0], signMat: a.signMats[0], isAnchor: true
    };
    const shops = [
        { x: -16, z: 17.5, rotY: Math.PI, w: 14, h: 5.8, d: 13, wallMat: a.sandWallMat, awningMat: a.awningMats[1], signMat: a.signMats[1] },
        { x: 0,   z: 17.5, rotY: Math.PI, w: 14, h: 6.2, d: 13, wallMat: a.creamWallMat, awningMat: a.awningMats[2], signMat: a.signMats[2] },
        { x: 16,  z: 17.5, rotY: Math.PI, w: 14, h: 5.8, d: 13, wallMat: a.sandWallMat, awningMat: a.awningMats[0], signMat: a.signMats[3] }
    ];

    const rotateOffset = (ox, oz) => rotSteps === 0 ? [ox, oz] : [oz, -ox];
    [anchorCfg, ...shops].forEach(cfg => {
        const [rx, rz] = rotateOffset(cfg.x, cfg.z);
        addStorefrontBuilding(group, colliders, { ...cfg, x: bx + rx, z: bz + rz, rotY: cfg.rotY + rotY }, a);
    });
}
