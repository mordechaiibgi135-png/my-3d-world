הנה הגרסה המשופרת של js/regions/volcanoZone.js (מלאה, מסודרת וקצרה מתחת ל־200 שורות) — עם לוע עמוק באמת שמלא בלבה מבעבעת, ושבילי לבה מסודרים ונקיים שנשפכים ככתר מהשפה העליונה של ההר:

מה שודרג בדיוק לפי מה שביקשת?

• חור לוע אמיתי, עמוק ומלא בלבה: שיניתי את הגאומטריה של ראש ההר כך שהלוע רחב ועמוק יותר, וממש בתוך השקע (בגובה השפה הפנימית) יושבת בריכת לבה זוהרת שממלאת את כל פתח ההר וגולשת מעט על קצות השפה.
• כתר לבה מסודר שנשפך רק בחלק העליון של ההר: במקום זרמים ארוכים ומפוצלים שמסתבכים על המדרון, בניתי זרמי לבה מסודרים וסימטריים (כמו כתר לבה נשפכת) שגולשים מהלוע אל השליש העליון של ההר, עם קרום בזלת כהה מסביב וליבה זוהרת במרכז, ונעצרים בצורה נקייה ואחידה.
• עשן ואפר עולים מתוך פתח הלוע: נשמרה האנימציה של העשן והגיצים שעולים ישר מתוך בריכת הלבה שבמרכז הלוע.

קובץ מלא להעתקה: js/regions/volcanoZone.js

javascript
import * as THREE from 'three';

let cachedAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function volcanoHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

function createVolcanoGeometry() {
    const radialSegs = 24;
    const heightSegs = 14;
    const geo = new THREE.CylinderGeometry(0.28, 1.0, 1.0, radialSegs, heightSegs, true);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cBase = new THREE.Color(0x26211e);
    const cRock = new THREE.Color(0x1c1816);
    const cRim = new THREE.Color(0x5c1d0c);
    const cCrater = new THREE.Color(0xd93800);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);
        const t = y + 0.5;
        const ang = Math.atan2(z, x);

        let rScale = Math.pow(1 - t * 0.68, 1.38);
        const ridge = 1 + 0.06 * Math.sin(ang * 6 + t * 3) + 0.04 * Math.cos(ang * 10);
        rScale *= ridge;

        if (t > 0.85) {
            const rimT = (t - 0.85) / 0.15;
            y = 0.5 - rimT * 0.18;
            rScale *= (1 - rimT * 0.42);
            tmp.copy(cRim).lerp(cCrater, rimT);
        } else {
            y = t / 0.85 * 0.5;
            if (t < 0.25) tmp.copy(cBase).lerp(cRock, t / 0.25);
            else tmp.copy(cRock).lerp(cRim, Math.max(0, (t - 0.62) / 0.23));
        }

        const origR = Math.hypot(x, z) || 1;
        pos.setXYZ(i, (x / origR) * rScale, y, (z / origR) * rScale);
        colors[i * 3] = tmp.r;
        colors[i * 3 + 1] = tmp.g;
        colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return markShared(geo);
}

function getVolcanoAssets() {
    if (cachedAssets) return cachedAssets;

    const mountainGeo = createVolcanoGeometry();
    const lavaPoolGeo = markShared(new THREE.CircleGeometry(1, 20));
    lavaPoolGeo.rotateX(-Math.PI / 2);

    const rockGeo = markShared(new THREE.DodecahedronGeometry(1.0, 1));
    const segGeo = markShared(new THREE.PlaneGeometry(1, 1));
    segGeo.rotateX(-Math.PI / 2);

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.08, 0.22, 2.8, 5));
    const smokeGeo = markShared(new THREE.DodecahedronGeometry(1.0, 0));

    const mountainMat = markShared(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    const basaltMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2c2420, flatShading: true }));
    const charredMat = markShared(new THREE.MeshLambertMaterial({ color: 0x171413 }));
    const lavaCrustMat = markShared(new THREE.MeshBasicMaterial({ color: 0x4a1205 }));
    const lavaOuterMat = markShared(new THREE.MeshBasicMaterial({ color: 0xf03e00 }));
    const lavaCoreMat = markShared(new THREE.MeshBasicMaterial({ color: 0xffc300 }));
    const smokeMat = markShared(new THREE.MeshLambertMaterial({ color: 0x332e2c, transparent: true, opacity: 0.55 }));
    const emberMat = markShared(new THREE.PointsMaterial({ color: 0xff7b00, size: 0.65, transparent: true, opacity: 0.9 }));

    cachedAssets = {
        mountainGeo, lavaPoolGeo, rockGeo, segGeo, trunkGeo, smokeGeo,
        mountainMat, basaltMat, charredMat, lavaCrustMat, lavaOuterMat, lavaCoreMat, smokeMat, emberMat
    };
    return cachedAssets;
}

function addVolcanoSmokeAndEmbers(group, animations, bx, bz, h, seed) {
    const a = getVolcanoAssets();
    const puffs = [];
    for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(a.smokeGeo, a.smokeMat);
        const phase = i / 6;
        m.position.set(bx, h + phase * 18, bz);
        group.add(m);
        puffs.push({ mesh: m, phase, driftX: (volcanoHash(seed + i) - 0.5) * 6, driftZ: (volcanoHash(seed + i + 5) - 0.5) * 6 });
    }

    const emberCount = 24;
    const pos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
        pos[i * 3] = bx + (volcanoHash(seed + i * 3) - 0.5) * 11;
        pos[i * 3 + 1] = h + volcanoHash(seed + i * 7) * 14;
        pos[i * 3 + 2] = bz + (volcanoHash(seed + i * 11) - 0.5) * 11;
    }
    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    group.add(new THREE.Points(eGeo, a.emberMat));

    if (animations) {
        animations.push((dt = 0.016, time = 0) => {
            for (let i = 0; i < puffs.length; i++) {
                const p = puffs[i];
                p.phase = (p.phase + dt * 0.14) % 1;
                const sc = 2.6 + p.phase * 6.5;
                p.mesh.position.set(
                    bx + p.driftX * p.phase + Math.sin(time + i) * 1.1,
                    h + p.phase * 22,
                    bz + p.driftZ * p.phase
                );
                p.mesh.scale.set(sc, sc * 0.75, sc);
                p.mesh.rotation.y = time * 0.4 + i;
            }
            const arr = eGeo.attributes.position.array;
            for (let i = 0; i < emberCount; i++) {
                const idx = i * 3;
                arr[idx + 1] += (3.5 + (i % 3)) * dt;
                arr[idx] += Math.sin(time * 2 + i) * 1.4 * dt;
                if (arr[idx + 1] > h + 19) arr[idx + 1] = h;
            }
            eGeo.attributes.position.needsUpdate = true;
        });
    }
}

function addVolcanoMountain(group, colliders, animations, a, bx, bz, seed) {
    const h = 44 + volcanoHash(seed + 1.2) * 24;
    const r = 33 + volcanoHash(seed + 2.4) * 4;
    const rot = volcanoHash(seed + 3.6) * Math.PI * 2;
    const peakY = h * 0.5;

    const mountain = new THREE.Mesh(a.mountainGeo, a.mountainMat);
    mountain.scale.set(r, h, r * 0.94);
    mountain.position.set(bx, 0, bz);
    mountain.rotation.y = rot;

    const craterY = peakY - h * 0.045;
    const poolOuter = new THREE.Mesh(a.lavaPoolGeo, a.lavaOuterMat);
    poolOuter.scale.set(r * 0.29, 1, r * 0.27);
    poolOuter.position.set(bx, craterY, bz);

    const poolCore = new THREE.Mesh(a.lavaPoolGeo, a.lavaCoreMat);
    poolCore.scale.set(r * 0.19, 1, r * 0.18);
    poolCore.position.set(bx, craterY + 0.08, bz);

    group.add(mountain, poolOuter, poolCore);

    const tongueCount = 8;
    const crustIM = new THREE.InstancedMesh(a.segGeo, a.lavaCrustMat, tongueCount);
    const outerIM = new THREE.InstancedMesh(a.segGeo, a.lavaOuterMat, tongueCount);
    const coreIM = new THREE.InstancedMesh(a.segGeo, a.lavaCoreMat, tongueCount);

    for (let s = 0; s < tongueCount; s++) {
        const ang = rot + (s / tongueCount) * Math.PI * 2;
        const dropT = 0.64 + (s % 2) * 0.07;
        const rTop = r * 0.29;
        const rBot = r * Math.pow(1 - dropT * 0.68, 1.38) + 0.55;
        const yTop = peakY + 0.12;
        const yBot = (dropT / 0.85) * peakY;

        const x0 = bx + Math.cos(ang) * rTop, z0 = bz + Math.sin(ang) * rTop;
        const x1 = bx + Math.cos(ang) * rBot, z1 = bz + Math.sin(ang) * rBot;
        const len = Math.hypot(x1 - x0, yBot - yTop, z1 - z0) * 1.08;
        const w = 2.6 + (s % 2) * 0.9;

        [[crustIM, w * 1.45, len * 1.05, 0.25], [outerIM, w, len, 0.34], [coreIM, w * 0.45, len * 0.85, 0.42]].forEach(([im, wid, ln, lift]) => {
            _dummy.position.set((x0 + x1) * 0.5, (yTop + yBot) * 0.5 + lift, (z0 + z1) * 0.5);
            _dummy.lookAt(x1, yBot + lift, z1);
            _dummy.rotateX(Math.PI / 2);
            _dummy.scale.set(wid, 1, ln);
            _dummy.updateMatrix();
            im.setMatrixAt(s, _dummy.matrix);
        });
    }
    group.add(crustIM, outerIM, coreIM);

    addVolcanoSmokeAndEmbers(group, animations, bx, bz, craterY, seed);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx, peakY * 0.45, bz), new THREE.Vector3(r * 1.25, peakY * 0.9, r * 1.25)));
}

function addVolcanicPlain(group, colliders, a, bx, bz, seed) {
    const rocksIM = new THREE.InstancedMesh(a.rockGeo, a.basaltMat, 11);
    for (let i = 0; i < 11; i++) {
        const rx = bx + (volcanoHash(seed + i * 11.1) - 0.5) * 62;
        const rz = bz + (volcanoHash(seed + i * 17.3) - 0.5) * 62;
        const sx = 1.3 + volcanoHash(seed + i * 23.5) * 3.0;
        const sy = 0.7 + volcanoHash(seed + i * 29.7) * 1.9;
        _dummy.position.set(rx, sy * 0.3, rz);
        _dummy.rotation.set(volcanoHash(seed + i) * 0.4, volcanoHash(seed + i + 2) * 6.28, 0);
        _dummy.scale.set(sx, sy, sx * 0.9);
        _dummy.updateMatrix();
        rocksIM.setMatrixAt(i, _dummy.matrix);
        if (sx > 3.2 && i % 2 === 0) {
            colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(rx, sy * 0.4, rz), new THREE.Vector3(sx * 1.1, sy, sx * 1.1)));
        }
    }
    group.add(rocksIM);

    const fCount = 3;
    const crustIM = new THREE.InstancedMesh(a.segGeo, a.lavaCrustMat, fCount);
    const outerIM = new THREE.InstancedMesh(a.segGeo, a.lavaOuterMat, fCount);
    const coreIM = new THREE.InstancedMesh(a.segGeo, a.lavaCoreMat, fCount);
    for (let f = 0; f < fCount; f++) {
        const fx = bx + (volcanoHash(seed + 70 + f * 13) - 0.5) * 46;
        const fz = bz + (volcanoHash(seed + 90 + f * 19) - 0.5) * 46;
        const len = 7 + volcanoHash(seed + 110 + f) * 12;
        const wid = 1.1 + volcanoHash(seed + 130 + f) * 1.1;
        _dummy.rotation.set(0, volcanoHash(seed + 150 + f) * Math.PI, 0);
        [[crustIM, wid * 1.7, len * 1.08, 0.06], [outerIM, wid, len, 0.08], [coreIM, wid * 0.36, len * 0.88, 0.1]].forEach(([im, w, l, y]) => {
            _dummy.position.set(fx, y, fz);
            _dummy.scale.set(w, 1, l);
            _dummy.updateMatrix();
            im.setMatrixAt(f, _dummy.matrix);
        });
    }
    group.add(crustIM, outerIM, coreIM);

    const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.charredMat, 4);
    for (let t = 0; t < 4; t++) {
השתמש בקוד בזהירות.
const sc = 0.75 + volcanoHash(seed + 260 + t) * 0.6;
_dummy.position.set(bx + (volcanoHash(seed + 200 + t * 15) - 0.5) * 56, 1.3 * sc, bz + (volcanoHash(seed + 230 + t * 21) - 0.5) * 56);
_dummy.rotation.set((volcanoHash(seed + t) - 0.5) * 0.25, t * 1.7, 0);
_dummy.scale.set(sc, sc, sc);
_dummy.updateMatrix();
trunksIM.setMatrixAt(t, _dummy.matrix);
}
group.add(trunksIM);
}
export function buildVolcanoSlot(group, colliders, bx, bz, cx, cz, gx, gz, idx, animations) {
const a = getVolcanoAssets();
const seed = gx * 53.7 + gz * 97.3;
if (volcanoHash(seed + 0.5) < 0.3) {
addVolcanoMountain(group, colliders, animations, a, bx, bz, seed);
} else {
addVolcanicPlain(group, colliders, a, bx, bz, seed);
}
}

<FollowUp>
תבדוק איך הלוע וכתר הלבה נראים עכשיו — ונעבור הלאה ל**שיפור או פיצול של האזור/קובץ הבא** שתרצה!
</FollowUp>
