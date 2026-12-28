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
    const geo = new THREE.CylinderGeometry(0.28, 1.0, 1.0, 24, 14, true);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cBase = new THREE.Color(0x26211e), cRock = new THREE.Color(0x1c1816);
    const cRim = new THREE.Color(0x5c1d0c), cCrater = new THREE.Color(0xd93800);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const t = y + 0.5, ang = Math.atan2(z, x);
        let rScale = Math.pow(1 - t * 0.68, 1.38) * (1 + 0.05 * Math.sin(ang * 6 + t * 3) + 0.03 * Math.cos(ang * 10));

        if (t > 0.85) {
            const rimT = (t - 0.85) / 0.15;
            y = 0.5 - rimT * 0.18;
            rScale *= (1 - rimT * 0.42);
            tmp.copy(cRim).lerp(cCrater, rimT);
        } else {
            y = (t / 0.85) * 0.5;
            if (t < 0.25) tmp.copy(cBase).lerp(cRock, t / 0.25);
            else tmp.copy(cRock).lerp(cRim, Math.max(0, (t - 0.62) / 0.23));
        }

        const origR = Math.hypot(x, z) || 1;
        pos.setXYZ(i, (x / origR) * rScale, y, (z / origR) * rScale);
        colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return markShared(geo);
}

function createBurnedTreeGeometry() {
    const parts = [];
    const addLimb = (rTop, rBot, len, x, y, z, rx, rz) => {
        const g = new THREE.CylinderGeometry(rTop, rBot, len, 5).toNonIndexed();
        g.translate(0, len * 0.5, 0);
        g.rotateX(rx);
        g.rotateZ(rz);
        g.translate(x, y, z);
        parts.push(g);
    };
    addLimb(0.14, 0.26, 2.4, 0, 0, 0, 0.03, -0.02);
    addLimb(0.06, 0.13, 1.6, -0.04, 2.25, 0.06, 0.18, 0.48);
    addLimb(0.05, 0.12, 1.4, -0.04, 2.15, -0.05, -0.22, -0.52);
    addLimb(0.025, 0.06, 0.85, -0.75, 3.6, 0.32, 0.1, 0.2);
    addLimb(0.02, 0.05, 0.75, 0.62, 3.3, -0.34, -0.15, -0.85);

    const totalVerts = parts.reduce((sum, g) => sum + g.attributes.position.count, 0);
    const mergedPos = new Float32Array(totalVerts * 3);
    let offset = 0;
    parts.forEach(g => {
        mergedPos.set(g.attributes.position.array, offset);
        offset += g.attributes.position.array.length;
    });
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
    merged.computeVertexNormals();
    return markShared(merged);
}

function getVolcanoAssets() {
    if (cachedAssets) return cachedAssets;
    const mountainGeo = createVolcanoGeometry();
    const burnedTreeGeo = createBurnedTreeGeometry();
    const moundGeo = markShared(new THREE.ConeGeometry(1, 1, 10));
    const lavaPoolGeo = markShared(new THREE.CircleGeometry(1, 20));
    lavaPoolGeo.rotateX(-Math.PI / 2);
    const smokeGeo = markShared(new THREE.DodecahedronGeometry(1.0, 0));

    cachedAssets = {
        mountainGeo, burnedTreeGeo, moundGeo, lavaPoolGeo, smokeGeo,
        mountainMat: markShared(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })),
        ashMoundMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1e1a17, flatShading: true })),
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
        const phase = i / 6;
        m.position.set(bx, h + phase * 18, bz);
        group.add(m);
        return { mesh: m, phase, dx: (volcanoHash(seed + i) - 0.5) * 6, dz: (volcanoHash(seed + i + 5) - 0.5) * 6 };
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
    const valid = [];
    for (let i = 0; i < count * 4 && valid.length < count; i++) {
        const tx = bx + (volcanoHash(seed + 200 + i * 15.7) - 0.5) * 64;
        const tz = bz + (volcanoHash(seed + 230 + i * 21.3) - 0.5) * 64;
        if (Math.hypot(tx - bx, tz - bz) < minCenterDist) continue;
        if (valid.some(v => Math.hypot(v.x - tx, v.z - tz) < 4.2)) continue;
        valid.push({ x: tx, z: tz, sc: 0.75 + volcanoHash(seed + 260 + i) * 0.65, rot: volcanoHash(seed + i) * 6.28 });
    }
    if (valid.length === 0) return;

    const treesIM = new THREE.InstancedMesh(a.burnedTreeGeo, a.charredMat, valid.length);
    valid.forEach((t, i) => {
        _dummy.position.set(t.x, 0, t.z);
        _dummy.rotation.set(0, t.rot, 0);
        _dummy.scale.set(t.sc, t.sc * (0.9 + volcanoHash(seed + i * 3) * 0.25), t.sc);
        _dummy.updateMatrix();
        treesIM.setMatrixAt(i, _dummy.matrix);
    });
    group.add(treesIM);
}

export function buildVolcanoSlot(group, colliders, bx, bz, cx, cz, gx, gz, idx, animations) {
    const a = getVolcanoAssets();
    const seed = gx * 53.7 + gz * 97.3;
    const slotRoll = volcanoHash(seed + 0.5);

    if (slotRoll < 0.30) {
        // סוג משבצת 1: הר געש פעיל + מעט עצים שרופים בהיקף
        const h = 44 + volcanoHash(seed + 1.2) * 24;
        const r = 31 + volcanoHash(seed + 2.4) * 3;
        const peakY = h * 0.5, craterY = peakY - h * 0.045;

        const mountain = new THREE.Mesh(a.mountainGeo, a.mountainMat);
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
    } else if (slotRoll < 0.75) {
        // סוג משבצת 2: יער שרוף (10-14 עצים שרופים בצפיפות משתנה)
        const count = 10 + Math.floor(volcanoHash(seed + 8.1) * 5);
        addBurnedTrees(group, a, bx, bz, seed, count, 0);
    } else {
        // סוג משבצת 3: מישור אפר עם גבעת בזלת נמוכה ועצים בודדים
        const mound = new THREE.Mesh(a.moundGeo, a.ashMoundMat);
        const mr = 14 + volcanoHash(seed + 4.4) * 6;
        const mh = 4.5 + volcanoHash(seed + 5.5) * 3.5;
        mound.scale.set(mr, mh, mr * 0.9);
        mound.position.set(bx, mh * 0.45, bz);
        group.add(mound);
        addBurnedTrees(group, a, bx, bz, seed, 4, mr * 0.85);
    }
}
