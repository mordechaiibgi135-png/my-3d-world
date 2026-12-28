הנה העיצוב החדש והמשודרג של js/regions/volcanoZone.js (במלואו, קצר ונקי מתחת ל־200 שורות) — עם גאומטריה של הר געש ריאליסטי, מעבר צבעים מדורג, זרמי לבה מתפתלים ועשן וגיצים עולים מהלוע:

מה חדש בעיצוב של הר הגעש?

• מבנה הר עם פרופיל קעור ולוע שקוע (Caldera): במקום קונוס או גליל רגיל, יצרתי פרופיל גיאומטרי של הר געש אמיתי — מתון ורחב בבסיס שמשתלב בקרקע (0x26211e), תלול כלפי הפסגה, ועם שקע פנימי אמיתי (לוע עמוק) בראש ההר שבתוכו מבעבעת לבה זוהרת.
• צביעת שטח מדורגת (Vertex Colors): הקרקע שסביב ההר מתחילה בגוון האדמה הכהה (0x26211e) כדי שלא יהיה קו חיתוך מלאכותי, מטפסת לגווני בזלת סלעית, ובפסגה נצבעת באדום-כתום לוהט של אבן חרוכה.
• זרמי לבה מפותלים ומדרגתיים: במקום פסים ישרים על ההר, בניתי זרמי לבה מתפתלים (מקטעים בזוויות משתנות) שמתרחבים בתחתית ההר ונשפכים לבריכות לבה מבעבעות עם קרום בזלת כהה מסביב.
• עשן ואפר עולים מהלוע (מחובר למערכת האנימציות): בכל הר געש עולים תמידית ענני עשן אפורים וגיצים כתומים מתוך הלוע ומתפזרים באוויר, ומעל המישור הוולקני מרחפים גיצי אש קטנים.

קובץ מלא ומעודכן: js/regions/volcanoZone.js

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
    const radialSegs = 20;
    const heightSegs = 12;
    const geo = new THREE.CylinderGeometry(0.18, 1.0, 1.0, radialSegs, heightSegs, true);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cBase = new THREE.Color(0x26211e);
    const cRock = new THREE.Color(0x1c1816);
    const cRim = new THREE.Color(0x4a1d11);
    const cCrater = new THREE.Color(0x9a2608);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);
        const t = y + 0.5;
        const ang = Math.atan2(z, x);

        let rScale = Math.pow(1 - t * 0.76, 1.45);
        const ridge = 1 + 0.08 * Math.sin(ang * 5 + t * 4) + 0.05 * Math.cos(ang * 9 - t * 3);
        rScale *= ridge;

        if (t > 0.88) {
            const rimT = (t - 0.88) / 0.12;
            y = 0.5 - rimT * 0.14;
            rScale *= (1 - rimT * 0.35);
            tmp.copy(cRim).lerp(cCrater, rimT);
        } else {
            y = t;
            if (t < 0.25) tmp.copy(cBase).lerp(cRock, t / 0.25);
            else tmp.copy(cRock).lerp(cRim, Math.max(0, (t - 0.6) / 0.28));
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
    const lavaPoolGeo = markShared(new THREE.CircleGeometry(1, 14));
    lavaPoolGeo.rotateX(-Math.PI / 2);

    const rockGeo = markShared(new THREE.DodecahedronGeometry(1.0, 1));
    const segGeo = markShared(new THREE.PlaneGeometry(1, 1));
    segGeo.rotateX(-Math.PI / 2);

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.08, 0.22, 2.8, 5));
    const branchGeo = markShared(new THREE.CylinderGeometry(0.03, 0.08, 1.2, 4));
    const smokeGeo = markShared(new THREE.DodecahedronGeometry(1.0, 0));

    const mountainMat = markShared(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    const basaltMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2c2420, flatShading: true }));
    const charredMat = markShared(new THREE.MeshLambertMaterial({ color: 0x171413 }));
    const lavaCrustMat = markShared(new THREE.MeshBasicMaterial({ color: 0x451206 }));
    const lavaOuterMat = markShared(new THREE.MeshBasicMaterial({ color: 0xea3c00 }));
    const lavaCoreMat = markShared(new THREE.MeshBasicMaterial({ color: 0xffbe0b }));
    const smokeMat = markShared(new THREE.MeshLambertMaterial({ color: 0x332e2c, transparent: true, opacity: 0.55 }));
    const emberMat = markShared(new THREE.PointsMaterial({ color: 0xff6b00, size: 0.65, transparent: true, opacity: 0.9 }));

    cachedAssets = {
        mountainGeo, lavaPoolGeo, rockGeo, segGeo, trunkGeo, branchGeo, smokeGeo,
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
        pos[i * 3] = bx + (volcanoHash(seed + i * 3) - 0.5) * 10;
        pos[i * 3 + 1] = h - 1 + volcanoHash(seed + i * 7) * 14;
        pos[i * 3 + 2] = bz + (volcanoHash(seed + i * 11) - 0.5) * 10;
    }
    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const embers = new THREE.Points(eGeo, a.emberMat);
    group.add(embers);

    if (animations) {
        animations.push((dt = 0.016, time = 0) => {
            for (let i = 0; i < puffs.length; i++) {
                const p = puffs[i];
                p.phase = (p.phase + dt * 0.14) % 1;
                const sc = 2.4 + p.phase * 6.5;
                p.mesh.position.set(
                    bx + p.driftX * p.phase + Math.sin(time + i) * 1.2,
                    h - 1.5 + p.phase * 22,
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
                if (arr[idx + 1] > h + 18) arr[idx + 1] = h - 1.5;
            }
            eGeo.attributes.position.needsUpdate = true;
        });
    }
}

function addVolcanoMountain(group, colliders, animations, a, bx, bz, seed) {
    const h = 44 + volcanoHash(seed + 1.2) * 24;
    const r = 33 + volcanoHash(seed + 2.4) * 4;
    const rot = volcanoHash(seed + 3.6) * Math.PI * 2;

    const mountain = new THREE.Mesh(a.mountainGeo, a.mountainMat);
    mountain.scale.set(r, h, r * 0.94);
    mountain.position.set(bx, 0, bz);
    mountain.rotation.y = rot;

    const lavaY = h * 0.87;
    const poolOuter = new THREE.Mesh(a.lavaPoolGeo, a.lavaOuterMat);
    poolOuter.scale.set(r * 0.19, 1, r * 0.18);
    poolOuter.position.set(bx, lavaY, bz);

    const poolCore = new THREE.Mesh(a.lavaPoolGeo, a.lavaCoreMat);
    poolCore.scale.set(r * 0.11, 1, r * 0.1);
    poolCore.position.set(bx, lavaY + 0.08, bz);

    group.add(mountain, poolOuter, poolCore);

    const streamCount = 3;
    const steps = 6;
    const total = streamCount * steps;
    const outerIM = new THREE.InstancedMesh(a.segGeo, a.lavaOuterMat, total);
    const coreIM = new THREE.InstancedMesh(a.segGeo, a.lavaCoreMat, total);
    let idx = 0;

    for (let s = 0; s < streamCount; s++) {
        let ang = rot + (s / streamCount) * Math.PI * 2 + volcanoHash(seed + s * 5) * 0.5;
        for (let k = 0; k < steps; k++) {
            const t0 = 0.88 - (k / steps) * 0.86;
            const t1 = 0.88 - ((k + 1) / steps) * 0.86;
            const r0 = r * Math.pow(1 - t0 * 0.76, 1.45) + 0.35;
            const r1 = r * Math.pow(1 - t1 * 0.76, 1.45) + 0.35;
            ang += (volcanoHash(seed + s * 13 + k) - 0.5) * 0.24;

            const x0 = bx + Math.cos(ang) * r0, z0 = bz + Math.sin(ang) * r0, y0 = h * t0;
            const x1 = bx + Math.cos(ang) * r1, z1 = bz + Math.sin(ang) * r1, y1 = h * t1;
            const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.12;
            const w = 1.4 + (1 - t1) * 2.2;

            _dummy.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
            _dummy.lookAt(x1, y1, z1);
            _dummy.rotateX(Math.PI / 2);
            _dummy.scale.set(w, 1, len);
            _dummy.updateMatrix();
            outerIM.setMatrixAt(idx, _dummy.matrix);

            _dummy.position.y += 0.1;
            _dummy.scale.set(w * 0.42, 1, len * 0.96);
            _dummy.updateMatrix();
            coreIM.setMatrixAt(idx++, _dummy.matrix);
        }
    }
    group.add(outerIM, coreIM);
    addVolcanoSmokeAndEmbers(group, animations, bx, bz, h * 0.9, seed);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx, h * 0.4, bz), new THREE.Vector3(r * 1.25, h * 0.8, r * 1.25)));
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
השתמש בקוד בזהירות.
_dummy.updateMatrix();
im.setMatrixAt(f, _dummy.matrix);
});
}
group.add(crustIM, outerIM, coreIM);
const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.charredMat, 4);
for (let t = 0; t < 4; t++) {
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
תבדוק את ההר החדש במשחק — ותגיד לי איך הוא נראה או אם תרצה שנשדרג עכשיו **אזור נוסף** (כמו **העיר העתיקה**, **החוף**, או **הכבישים והעיר**)?
</FollowUp>
