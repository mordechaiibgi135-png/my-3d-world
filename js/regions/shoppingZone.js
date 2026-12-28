import * as THREE from 'three';
import { getShopAssets } from './shoppingAssets.js';

function addPart(parent, geo, mat, x, y, z, w, h, d) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
}

function addStoreEntrance(sg, w, d, a) {
    const fz = d * 0.5;
    // מסגרת כניסה ודלת מוארת עם מרווחי עומק ברורים למניעת ריצוד
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 1.8, fz + 0.12, 3.6, 3.6, 0.24);
    addPart(sg, a.unitBox, a.doorGlowMat, 0, 1.7, fz + 0.26, 3.0, 3.2, 0.08);
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 1.7, fz + 0.33, 0.14, 3.2, 0.06);
    // גגון פלדה דק ונקי מעל הכניסה
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 3.85, fz + 1.0, Math.min(w * 0.5, 7.5), 0.22, 2.0);
}

function addRetailPavilion(group, colliders, x, z, rotY, variant, glassMat, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    let w = 17, h = 11, d = 15, maxH = h;

    if (variant === 0) {
        // מבנה דו-קומתי מדורג ונקי
        w = 18; h = 9.5; d = 15; maxH = 14.2;
        addPart(sg, a.unitBox, glassMat, 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.3, 0, w + 0.6, 0.6, d + 0.6);
        addPart(sg, a.unitBox, glassMat, 0, h + 2.6, -1.0, w - 4.5, 4.0, d - 3.5);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 4.85, -1.0, w - 4.0, 0.5, d - 3.0);
        addStoreEntrance(sg, w, d, a);
    } else if (variant === 1) {
        // מבנה מרכזי נקי עם מסגרת גג כהה
        w = 17; h = 12.0; d = 16; maxH = 13.5;
        addPart(sg, a.unitBox, glassMat, 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.35, 0, w + 0.6, 0.7, d + 0.6);
        addPart(sg, a.unitBox, a.darkSteelMat, 0, h + 1.2, 0, w - 3.5, 1.0, d - 3.5);
        addStoreEntrance(sg, w, d, a);
    } else if (variant === 2) {
        // מבנה אסימטרי עם אגף גבוה ואגף נמוך (ללא חפיפות)
        w = 18; h = 13.0; d = 15; maxH = h;
        addPart(sg, a.unitBox, glassMat, -2.5, h * 0.5, 0, 12.0, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, -2.5, h + 0.35, 0, 12.6, 0.7, d + 0.6);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 6.2, 4.2, 0.5, 5.4, 8.4, 12.5);
        addPart(sg, a.unitBox, a.darkSteelMat, 6.2, 8.65, 0.5, 5.8, 0.5, 12.9);
        addStoreEntrance(sg, 12.0, d, a);
    } else {
        // מבנה קלאסי נקי עם כותרת גג רחבה
        w = 16; h = 10.5; d = 15; maxH = h;
        addPart(sg, a.unitBox, glassMat, 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.4, 0, w + 0.6, 0.8, d + 0.6);
        addStoreEntrance(sg, w, d, a);
    }

    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, maxH * 0.5, z),
        new THREE.Vector3(swap ? d : w, maxH, swap ? w : d)
    ));
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();

    // גבהים מופרדים בבירור למניעת ריצוד גם במבט מלמעלה
    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(63, 63, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.12, bz);
    group.add(plaza);

    const centralLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
    centralLawn.scale.set(13, 13, 1);
    centralLawn.rotation.x = -Math.PI / 2;
    centralLawn.position.set(bx, 0.18, bz);
    group.add(centralLawn);

    const pavilions = [
        { ox: -17.5, oz: -17.5, rotY: 0 },
        { ox:  17.5, oz: -17.5, rotY: 0 },
        { ox: -17.5, oz:  17.5, rotY: Math.PI },
        { ox:  17.5, oz:  17.5, rotY: Math.PI }
    ];

    pavilions.forEach((p, sIdx) => {
        const variant = (Math.abs(gx + gz) + idx + sIdx) % 4;
        const glassMat = a.glassMats[(Math.abs(gx * 2 + gz) + sIdx) % a.glassMats.length];
        addRetailPavilion(group, colliders, bx + p.ox, bz + p.oz, p.rotY, variant, glassMat, a);
    });

    [[0, -24], [0, 24], [-24, 0], [24, 0], [-4.5, -4.5], [4.5, 4.5]].forEach(([lx, lz]) => {
        const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
        trunk.position.set(bx + lx, 1.2, bz + lz);
        const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
        crown.position.set(bx + lx, 3.2, bz + lz);
        group.add(trunk, crown);
    });
}
