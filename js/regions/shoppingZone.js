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
    // פורטל כניסה תלת-ממדי מודרני מוכן לכניסה עתידית
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 1.8, fz + 0.08, 3.6, 3.6, 0.24);
    addPart(sg, a.unitBox, a.doorGlowMat, 0, 1.7, fz + 0.12, 3.0, 3.2, 0.12);
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 1.7, fz + 0.19, 0.14, 3.2, 0.08);
    // גגון פלדה וזכוכית בולט מעל הכניסה
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 3.85, fz + 1.1, Math.min(w * 0.55, 8.0), 0.22, 2.2);
    addPart(sg, a.unitBox, a.canopyGlassMat, 0, 3.92, fz + 1.1, Math.min(w * 0.55, 8.0) - 0.3, 0.1, 1.9);
}

function addRetailPavilion(group, colliders, x, z, rotY, variant, glassMat, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    let w = 17, h = 11, d = 15, maxH = h;

    if (variant === 0) {
        // גלריית קניות דו-קומתית מדורגת
        w = 18; h = 9.5; d = 15; maxH = 14.5;
        addPart(sg, a.unitBox, glassMat, 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.3, 0, w + 0.6, 0.6, d + 0.6);
        addPart(sg, a.unitBox, glassMat, 0, h + 2.5, -1.2, w - 4.5, 4.4, d - 3.5);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 4.9, -1.2, w - 4.0, 0.5, d - 3.0);
        addStoreEntrance(sg, w, d, a);
    } else if (variant === 1) {
        // מבנה חנות מרכזי עם מסגרת אבן היקפית וגג פלדה
        w = 17; h = 12.5; d = 16; maxH = 14.0;
        addPart(sg, a.unitBox, glassMat, 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, -w * 0.5 + 0.6, h * 0.5, 0, 1.2, h, d + 0.3);
        addPart(sg, a.unitBox, a.stoneFacadeMat, w * 0.5 - 0.6, h * 0.5, 0, 1.2, h, d + 0.3);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
        addPart(sg, a.unitBox, a.darkSteelMat, 0, h + 1.2, 0, w - 3.0, 1.2, d - 3.0);
        addStoreEntrance(sg, w, d, a);
    } else if (variant === 2) {
        // מבנה L אסימטרי עם אגף גבוה ואגף נמוך
        w = 18; h = 13.5; d = 15; maxH = h;
        addPart(sg, a.unitBox, glassMat, -2.2, h * 0.5, 0, 12.5, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, -2.2, h + 0.35, 0, 13.0, 0.7, d + 0.5);
        addPart(sg, a.unitBox, a.warmStoneMat, 5.8, 4.2, 1.0, 6.0, 8.4, 12);
        addPart(sg, a.unitBox, a.darkSteelMat, 5.8, 8.6, 1.0, 6.4, 0.45, 12.4);
        addStoreEntrance(sg, 12.5, d, a);
    } else {
        // בוטיק זכוכית ואבן עם עמודי חזית
        w = 16; h = 10.5; d = 15; maxH = h;
        addPart(sg, a.unitBox, glassMat, 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.4, 0, w + 0.6, 0.8, d + 0.6);
        [-w * 0.36, w * 0.36].forEach(cx => {
            addPart(sg, a.unitBox, a.stoneFacadeMat, cx, h * 0.5, d * 0.5 + 0.25, 0.9, h, 0.5);
        });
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

    // רחבת מדרחוב נקייה + מדשאה מרכזית כמו בהייטק
    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(63, 63, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.08, bz);
    group.add(plaza);

    const centralLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
    centralLawn.scale.set(13, 13, 1);
    centralLawn.rotation.x = -Math.PI / 2;
    centralLawn.position.set(bx, 0.11, bz);
    group.add(centralLawn);

    // 4 חנויות נפרדות עם מרווחים גדולים ביניהן, כל אחת פונה למרכז הרחבה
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

    // עצים מסודרים סביב המדשאה ובשולי הרחבה
    [[0, -24], [0, 24], [-24, 0], [24, 0], [-4.5, -4.5], [4.5, 4.5]].forEach(([lx, lz]) => {
        const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
        trunk.position.set(bx + lx, 1.1, bz + lz);
        const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
        crown.position.set(bx + lx, 3.1, bz + lz);
        group.add(trunk, crown);
    });
}
