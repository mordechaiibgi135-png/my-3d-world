import * as THREE from 'three';
import { getShopAssets } from './shoppingAssets.js';

function addBox(parent, geo, mat, x, y, z, w, h, d) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
}

function addEntrancePortal(sg, w, d, signMat, a) {
    const fz = d * 0.5;
    // מפתן כניסה מוגבה + מסגרת פלדה כהה + דלת כפולה מוכנה לכניסה עתידית
    addBox(sg, a.unitBox, a.walkwayMat, 0, 0.08, fz + 1.1, 4.4, 0.16, 2.2);
    addBox(sg, a.unitBox, a.steelDarkMat, 0, 1.55, fz + 0.06, 3.0, 3.1, 0.22);
    addBox(sg, a.unitBox, a.doorInteriorMat, 0, 1.45, fz + 0.08, 2.5, 2.8, 0.14);
    addBox(sg, a.unitBox, a.steelDarkMat, 0, 1.45, fz + 0.16, 0.12, 2.8, 0.08);

    // גגון פלדה דק ומודרני + שלט חנות מעל הכניסה
    addBox(sg, a.unitBox, a.steelDarkMat, 0, 3.35, fz + 0.9, 5.2, 0.18, 1.8);
    addBox(sg, a.unitBox, a.steelDarkMat, 0, 4.25, fz + 0.14, Math.min(w * 0.55, 7.2), 1.05, 0.2);
    const signPlane = new THREE.Mesh(a.unitPlane, signMat);
    signPlane.scale.set(Math.min(w * 0.55, 7.2) - 0.24, 0.82, 1);
    signPlane.position.set(0, 4.25, fz + 0.26);
    sg.add(signPlane);

    // ויטרינות זכוכית משני צידי הדלת
    const sideOffset = w * 0.28;
    const winW = Math.max(2.6, w * 0.28);
    [-sideOffset, sideOffset].forEach(wx => {
        if (Math.abs(wx) + winW * 0.5 < w * 0.46) {
            addBox(sg, a.unitBox, a.steelDarkMat, wx, 1.75, fz + 0.04, winW, 2.6, 0.14);
            addBox(sg, a.unitBox, a.glassDarkMat, wx, 1.75, fz + 0.09, winW - 0.3, 2.3, 0.08);
        }
    });
}

function addDetachedStore(group, colliders, kind, x, z, rotY, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    let w = 15, h = 5.4, d = 12, totalH = h;

    if (kind === 'market') {
        w = 19; h = 5.6; d = 13; totalH = h;
        addBox(sg, a.unitBox, a.stuccoLightMat, 0, h * 0.5, 0, w, h, d);
        addBox(sg, a.unitBox, a.woodMat, 0, h * 0.5, d * 0.5 - 0.1, w - 0.4, h - 0.2, 0.25);
        addBox(sg, a.unitBox, a.roofDarkMat, 0, h + 0.25, 0, w + 0.4, 0.5, d + 0.4);
        addEntrancePortal(sg, w, d, a.signs.market, a);

    } else if (kind === 'fashion') {
        w = 15; h = 5.2; d = 12; totalH = 8.8;
        addBox(sg, a.unitBox, a.stuccoLightMat, 0, h * 0.5, 0, w, h, d);
        addBox(sg, a.unitBox, a.steelDarkMat, 0, h + 0.15, 0, w + 0.4, 0.3, d + 0.4);
        // קומה שנייה נסוגה מעט לאחור
        addBox(sg, a.unitBox, a.concreteMat, 0, h + 1.8, -1.0, w - 3.2, 3.4, d - 2.4);
        addBox(sg, a.unitBox, a.glassDarkMat, 0, h + 1.8, -1.0 + (d - 2.4) * 0.5 + 0.04, w - 5.2, 2.0, 0.1);
        addBox(sg, a.unitBox, a.roofDarkMat, 0, h + 3.6, -1.0, w - 2.8, 0.3, d - 2.0);
        addEntrancePortal(sg, w, d, a.signs.fashion, a);

    } else if (kind === 'cafe') {
        w = 13; h = 4.8; d = 11; totalH = h + 2.0;
        addBox(sg, a.unitBox, a.woodMat, 0, h * 0.5, 0, w, h, d);
        const gable = new THREE.Mesh(a.gableGeo, a.roofDarkMat);
        gable.scale.set(w + 0.8, 2.0, d + 0.8);
        gable.position.set(0, h, 0);
        sg.add(gable);
        addEntrancePortal(sg, w, d, a.signs.cafe, a);
        // שולחן ישיבה חיצוני קטן ליד הכניסה
        addBox(sg, a.cylGeo, a.steelDarkMat, 4.4, 0.4, d * 0.5 + 2.0, 0.8, 0.8, 0.8);
        addBox(sg, a.cylGeo, a.woodMat, 4.4, 0.82, d * 0.5 + 2.0, 1.3, 0.08, 1.3);

    } else {
        w = 15; h = 5.8; d = 12; totalH = h;
        addBox(sg, a.unitBox, a.concreteMat, 0, h * 0.5, 0, w, h, d);
        addBox(sg, a.unitBox, a.steelDarkMat, 0, h + 0.3, 0, w + 0.6, 0.6, d + 0.6);
        addEntrancePortal(sg, w, d, a.signs.tech, a);
    }

    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, totalH * 0.5, z),
        new THREE.Vector3(swap ? d : w, totalH, swap ? w : d)
    ));
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx, lamps = null) {
    const a = getShopAssets();

    // ריצוף רחב של מתחם הקניות + שבילי הליכה מצטלבים בין 4 החנויות הנפרדות
    addBox(group, a.unitPlane, a.pavingMat, bx, 0.05, bz, 75, 1, 75).rotation.x = -Math.PI / 2;
    addBox(group, a.unitPlane, a.walkwayMat, bx, 0.065, bz, 64, 1, 10).rotation.x = -Math.PI / 2;
    addBox(group, a.unitPlane, a.walkwayMat, bx, 0.065, bz, 10, 1, 64).rotation.x = -Math.PI / 2;

    // 4 חנויות עצמאיות עם מרווחים גדולים ביניהן, כל אחת פונה לשביל המרכזי
    const placements = [
        { ox: -17.5, oz: -17.0, rotY: 0 },
        { ox:  17.5, oz: -17.0, rotY: 0 },
        { ox: -17.5, oz:  17.0, rotY: Math.PI },
        { ox:  17.5, oz:  17.0, rotY: Math.PI }
    ];
    const kinds = ['market', 'fashion', 'cafe', 'tech'];
    const shift = Math.abs(gx * 3 + gz * 5 + idx) % 4;

    placements.forEach((p, i) => {
        const kind = kinds[(i + shift) % 4];
        addDetachedStore(group, colliders, kind, bx + p.ox, bz + p.oz, p.rotY, a);
    });

    // תאורת רחוב נמוכה ועצים בעציצים בצומת השבילים
    [[-6.5, -6.5], [6.5, 6.5]].forEach(([lx, lz]) => {
        addBox(group, a.cylGeo, a.steelDarkMat, bx + lx, 2.4, bz + lz, 0.1, 4.8, 0.1);
        addBox(group, a.unitBox, a.bulbMat, bx + lx, 4.85, bz + lz, 0.55, 0.18, 0.55);
    });
    [[6.5, -6.5], [-6.5, 6.5]].forEach(([tx, tz]) => {
        addBox(group, a.unitBox, a.concreteMat, bx + tx, 0.4, bz + tz, 1.4, 0.8, 1.4);
        const crown = new THREE.Mesh(a.crownGeo, a.foliageMat);
        crown.position.set(bx + tx, 2.0, bz + tz);
        group.add(crown);
    });
    if (Array.isArray(lamps) && !lamps.includes(a.bulbMat)) lamps.push(a.bulbMat);
}
