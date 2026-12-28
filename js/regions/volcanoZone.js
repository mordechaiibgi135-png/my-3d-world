הנה הגרסה המשודרגת והמלאה של js/regions/volcanoZone.js (~185 שורות) — עם 3 סוגי עצים שרופים מורכבים ומגוונים (במקום צורת Y אחידה), והרי בזלת קטומים ומדורגים בגדלים שונים ללא לבה או עשן:

מה שודרג עכשיו?

• 3 דגמים מורכבים של עצים שרופים: במקום עץ Y אחד, יצרתי 3 גאומטריות שונות של עצים שרופים (burnedTreeGeos):
	1. עץ גבוה מרובה ענפים: גזע ראשי מפותל עם 4 ענפים ראשיים וענפי משנה שצומחים בגבהים שונים.
	2. עץ רחב וענף: גזע עבה שמתפצל למספר זרועות מסועפות.
	3. גזע שבור עם זרדים צדדיים: עץ שרוף שחלקו העליון נשבר באלכסון עם ענפים דקים בצדדים.
• הרי בזלת קטומים במגוון גדלים (ללא לבה וללא עשן): בניתי גאומטריה ייעודית להרי בזלת (basaltHillGeo) בעלת אותו פרופיל קעור ופסגה קטומה-משוננת כמו הרי הגעש הגדולים (לא מחודדת), עם מעבר צבעים מאדמת בסיס לבזלת כהה ואפורה — והם מופיעים בגדלים שונים (נמוכים, בינוניים וגבוהים) במשבצות ההיקפיות.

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

function createVolcanoGeometry(isActive) {
    const geo = new THREE.CylinderGeometry(isActive ? 0.28 : 0.24, 1.0, 1.0, 24, 14, !isActive);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cBase = new THREE.Color(0x26211e), cRock = new THREE.Color(0x1b1715);
    const cRim = new THREE.Color(isActive ? 0x5c1d0c : 0x2e2824);
    const cCrater = new THREE.Color(isActive ? 0xd93800 : 0x221d1a);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const t = y + 0.5, ang = Math.atan2(z, x);
        let rScale = Math.pow(1 - t * 0.68, 1.38) * (1 + 0.05 * Math.sin(ang * 6 + t * 3) + 0.03 * Math.cos(ang * 10));

        if (isActive && t > 0.85) {
            const rimT = (t - 0.85) / 0.15;
            y = 0.5 - rimT * 0.18;
            rScale *= (1 - rimT * 0.42);
            tmp.copy(cRim).lerp(cCrater, rimT);
        } else {
            y = isActive ? (t / 0.85) * 0.5 : t * 0.55;
            if (t < 0.28) tmp.copy(cBase).lerp(cRock, t / 0.28);
            else tmp.copy(cRock).lerp(cRim, Math.max(0, (t - 0.55) / 0.45));
        }

        const origR = Math.hypot(x, z) || 1;
        pos.setXYZ(i, origR > 0.001 ? (x / origR) * rScale : 0, y, origR > 0.001 ? (z / origR) * rScale : 0);
        colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return markShared(geo);
}

function buildTreeMesh(limbs) {
    const parts = limbs.map(([rTop, rBot, len, x, y, z, rx, rz]) => {
        const g = new THREE.CylinderGeometry(rTop, rBot, len, 5).toNonIndexed();
        g.translate(0, len * 0.5, 0);
        g.rotateX(rx);
        g.rotateZ(rz);
        g.translate(x, y, z);
        return g;
    });
    const total = parts.reduce((s, g) => s + g.attributes.position.count, 0);
    const arr = new Float32Array(total * 3);
    let off = 0;
    parts.forEach(g => { arr.set(g.attributes.position.array, off); off += g.attributes.position.array.length; });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    return markShared(geo);
}

function createBurnedTreeVariants() {
    const t1 = buildTreeMesh([
        [0.12, 0.26, 2.5, 0, 0, 0, 0.03, -0.02],
        [0.06, 0.12, 1.8, -0.04, 2.3, 0.05, 0.06, 0.15],
        [0.04, 0.09, 1.3, -0.02, 1.8, 0.02, 0.25, 0.58],
        [0.04, 0.08, 1.2, 0.02, 2.4, -0.03, -0.28, -0.52],
        [0.03, 0.06, 0.9, -0.28, 3.8, 0.12, -0.15, 0.45],
        [0.02, 0.05, 0.75, 0.55, 2.8, -0.28, 0.1, -0.82],
        [0.02, 0.04, 0.7, -0.68, 2.7, 0.28, -0.1, 0.75]
    ]);
    const t2 = buildTreeMesh([
        [0.15, 0.29, 1.9, 0, 0, 0, -0.03, 0.03],
        [0.06, 0.13, 1.5, 0.04, 1.75, -0.04, 0.35, 0.42],
        [0.05, 0.12, 1.4, 0.04, 1.7, -0.04, -0.32, -0.46],
        [0.05, 0.11, 1.3, 0.04, 1.8, -0.04, 0.12, -0.55],
        [0.025, 0.06, 0.85, 0.62, 2.9, 0.42, 0.2, 0.65],
        [0.025, 0.06, 0.8, -0.56, 2.8, -0.45, -0.22, -0.6],
        [0.02, 0.05, 0.75, -0.64, 2.7, 0.1, 0.3, -0.25]
    ]);
    const t3 = buildTreeMesh([
        [0.11, 0.25, 2.8, 0, 0, 0, 0.04, 0.05],
        [0.04, 0.11, 1.1, 0.12, 2.65, 0.08, -0.12, -0.35],
        [0.035, 0.08, 1.15, 0.05, 1.5, 0.03, 0.22, 0.62],
        [0.03, 0.07, 1.0, 0.08, 2.1, 0.05, -0.26, -0.58],
        [0.02, 0.045, 0.65, 0.66, 2.3, 0.25, 0.15, 0.32]
    ]);
    return [t1, t2, t3];
}

function getVolcanoAssets() {
    if (cachedAssets) return cachedAssets;
    const lavaPoolGeo = markShared(new THREE.CircleGeometry(1, 20));
    lavaPoolGeo.rotateX(-Math.PI / 2);

    cachedAssets = {
        volcanoGeo: createVolcanoGeometry(true),
        basaltHillGeo: createVolcanoGeometry(false),
        treeVariants: createBurnedTreeVariants(),
        lavaPoolGeo,
        smokeGeo: markShared(new THREE.DodecahedronGeometry(1.0, 0)),
        mountainMat: markShared(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })),
        charredMat: markShared(new THREE.MeshLambertMaterial({ color: 0x151211, flatShading: true })),
        lavaOuterMat: markShared(new THREE.MeshBasicMaterial({ color: 0xf03e00 })),
        lavaCoreMat: markShared(new THREE.MeshBasicMaterial({ color: 0xffc300 })),
        smokeMat: markShared(new THREE.MeshLambertMaterial({ color: 0x332e2c, transparent: true, opacity: 0.55 })),
        emberMat: markShared(new THREE.PointsMaterial({ color: 0xff7b00, size: 0.65, transparent: true, opacity: 0.9 }))
    };
    return cachedAssets;
}

function addVolcanoSmokeAndEmbers(group, animations, bx, bz, h, seed) {
    const a = getVolcanoAssets();
    const puffs = Array.from({ length: 6 }, (_, i) => {
        const m = new THREE.Mesh(a.smokeGeo, a.smokeMat);
        m.position.set(bx, h + (i / 6) * 18, bz);
        group.add(m);
        return { mesh: m, phase: i / 6, dx: (volcanoHash(seed + i) - 0.5) * 6, dz: (volcanoHash(seed + i + 5) - 0.5) * 6 };
    });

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
            puffs.forEach((p, i) => {
                p.phase = (p.phase + dt * 0.14) % 1;
                const sc = 2.6 + p.phase * 6.5;
                p.mesh.position.set(bx + p.dx * p.phase + Math.sin(time + i) * 1.1, h + p.phase * 22, bz + p.dz * p.phase);
                p.mesh.scale.set(sc, sc * 0.75, sc);
                p.mesh.rotation.y = time * 0.4 + i;
            });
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

function addBurnedTrees(group, a, bx, bz, seed, count, minCenterDist) {
    const buckets = [[], [], []];
    const placed = [];
    for (let i = 0; i < count * 5 && placed.length < count; i++) {
        const tx = bx + (volcanoHash(seed + 200 + i * 15.7) - 0.5) * 64;
        const tz = bz + (volcanoHash(seed + 230 + i * 21.3) - 0.5) * 64;
        if (Math.hypot(tx - bx, tz - bz) < minCenterDist) continue;
        if (placed.some(v => Math.hypot(v.x - tx, v.z - tz) < 4.5)) continue;
        const item = { x: tx, z: tz, sc: 0.78 + volcanoHash(seed + 260 + i) * 0.65, rot: volcanoHash(seed + i) * 6.28, i };
        placed.push(item);
        buckets[i % 3].push(item);
    }

    buckets.forEach((list, vIdx) => {
        if (list.length === 0) return;
        const im = new THREE.InstancedMesh(a.treeVariants[vIdx], a.charredMat, list.length);
        list.forEach((t, idx) => {
            _dummy.position.set(t.x, 0, t.z);
            _dummy.rotation.set(0, t.rot, 0);
            _dummy.scale.set(t.sc, t.sc * (0.9 + volcanoHash(seed + t.i * 3) * 0.25), t.sc);
            _dummy.updateMatrix();
            im.setMatrixAt(idx, _dummy.matrix);
        });
        group.add(im);
    });
}

export function buildVolcanoSlot(group, colliders, bx, bz, cx, cz, gx, gz, idx, animations) {
    const a = getVolcanoAssets();
    const seed = gx * 53.7 + gz * 97.3;
    const slotRoll = volcanoHash(seed + 0.5);

    if (slotRoll < 0.28) {
        const h = 44 + volcanoHash(seed + 1.2) * 24;
        const r = 31 + volcanoHash(seed + 2.4) * 3;
        const peakY = h * 0.5, craterY = peakY - h * 0.045;

        const mountain = new THREE.Mesh(a.volcanoGeo, a.mountainMat);
        mountain.scale.set(r, h, r);
        mountain.position.set(bx, 0, bz);
        mountain.rotation.y = volcanoHash(seed + 3.6) * Math.PI * 2;

        const poolOuter = new THREE.Mesh(a.lavaPoolGeo, a.lavaOuterMat);
        poolOuter.scale.set(r * 0.29, 1, r * 0.29);
        poolOuter.position.set(bx, craterY, bz);

        const poolCore = new THREE.Mesh(a.lavaPoolGeo, a.lavaCoreMat);
        poolCore.scale.set(r * 0.19, 1, r * 0.19);
        poolCore.position.set(bx, craterY + 0.08, bz);

        group.add(mountain, poolOuter, poolCore);
        addVolcanoSmokeAndEmbers(group, animations, bx, bz, craterY, seed);
        addBurnedTrees(group, a, bx, bz, seed, 5, r * 0.96);
        colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx, peakY * 0.45, bz), new THREE.Vector3(r * 1.25, peakY * 0.9, r * 1.25)));
    } else if (slotRoll < 0.65) {
        const count = 10 + Math.floor(volcanoHash(seed + 8.1) * 5);
        addBurnedTrees(group, a, bx, bz, seed, count, 0);
    } else {
        const sizeRoll = volcanoHash(seed + 4.4);
        const r = sizeRoll < 0.4 ? (14 + volcanoHash(seed + 5.1) * 5) : (22 + volcanoHash(seed + 5.1) * 8);
        const h = sizeRoll < 0.4 ? (12 + volcanoHash(seed + 6.2) * 8) : (22 + volcanoHash(seed + 6.2) * 14);
        const hillY = h * 0.55;

        const hill = new THREE.Mesh(a.basaltHillGeo, a.mountainMat);
        hill.scale.set(r, h, r);
        hill.position.set(bx, 0, bz);
השתמש בקוד בזהירות.
hill.rotation.y = volcanoHash(seed + 7.3) * Math.PI * 2;
group.add(hill);
addBurnedTrees(group, a, bx, bz, seed, 5, r * 0.95);
colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx, hillY * 0.45, bz), new THREE.Vector3(r * 1.2, hillY * 0.9, r * 1.2)));
}
}

<FollowUp>
תבדוק איך הרי הבזלת והעצים השרופים נראים עכשיו — ונעבור הלאה ל**שיפור עיצובי או פיצול של האזור/קובץ הבא** שתרצה!
</FollowUp>
