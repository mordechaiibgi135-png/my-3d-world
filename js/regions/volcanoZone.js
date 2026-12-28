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
        const ridge = 1 + 0.05 * Math.sin(ang * 6 + t * 3) + 0.03 * Math.cos(ang * 10);
        rScale *= ridge;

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

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.11, 0.28, 3.8, 5));
    const branchGeo = markShared(new THREE.CylinderGeometry(0.04, 0.1, 1.6, 4));
    const smokeGeo = markShared(new THREE.DodecahedronGeometry(1.0, 0));

    const mountainMat = markShared(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    const charredMat = markShared(new THREE.MeshLambertMaterial({ color: 0x161312, flatShading: true }));
    const lavaOuterMat = markShared(new THREE.MeshBasicMaterial({ color: 0xf03e00 }));
    const lavaCoreMat = markShared(new THREE.MeshBasicMaterial({ color: 0xffc300 }));
    const smokeMat = markShared(new THREE.MeshLambertMaterial({ color: 0x332e2c, transparent: true, opacity: 0.55 }));
    const emberMat = markShared(new THREE.PointsMaterial({ color: 0xff7b00, size: 0.65, transparent: true, opacity: 0.9 }));

    cachedAssets = {
        mountainGeo, lavaPoolGeo, trunkGeo, branchGeo, smokeGeo,
        mountainMat, charredMat, lavaOuterMat, lavaCoreMat, smokeMat, emberMat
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

function addBurnedTrees(group, a, bx, bz, seed, count, minCenterDist) {
    const positions = [];
    for (let i = 0; i < count * 3 && positions.length < count; i++) {
        const tx = bx + (volcanoHash(seed + 200 + i * 15.7) - 0.5) * 64;
        const tz = bz + (volcanoHash(seed + 230 + i * 21.3) - 0.5) * 64;
        if (Math.hypot(tx - bx, tz - bz) < minCenterDist) continue;
        positions.push({ x: tx, z: tz, sc: 0.8 + volcanoHash(seed + 260 + i) * 0.65, rot: volcanoHash(seed + i) * 6.28 });
    }
    if (positions.length === 0) return;

    const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.charredMat, positions.length);
    const branchesIM = new THREE.InstancedMesh(a.branchGeo, a.charredMat, positions.length * 2);

    positions.forEach((t, i) => {
        const tiltX = (volcanoHash(seed + i + 1) - 0.5) * 0.22;
        const tiltZ = (volcanoHash(seed + i + 3) - 0.5) * 0.22;
        _dummy.position.set(t.x, 1.8 * t.sc, t.z);
        _dummy.rotation.set(tiltX, t.rot, tiltZ);
        _dummy.scale.set(t.sc, t.sc, t.sc);
        _dummy.updateMatrix();
        trunksIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(t.x + Math.cos(t.rot) * 0.45 * t.sc, 2.7 * t.sc, t.z + Math.sin(t.rot) * 0.45 * t.sc);
        _dummy.rotation.set(0.3, t.rot, -0.85);
        _dummy.scale.set(t.sc, t.sc, t.sc);
        _dummy.updateMatrix();
        branchesIM.setMatrixAt(i * 2, _dummy.matrix);

        _dummy.position.set(t.x - Math.cos(t.rot) * 0.35 * t.sc, 2.1 * t.sc, t.z - Math.sin(t.rot) * 0.35 * t.sc);
        _dummy.rotation.set(-0.25, t.rot + 2.1, 0.78);
        _dummy.scale.set(t.sc * 0.85, t.sc * 0.85, t.sc * 0.85);
        _dummy.updateMatrix();
        branchesIM.setMatrixAt(i * 2 + 1, _dummy.matrix);
    });

    group.add(trunksIM, branchesIM);
}

export function buildVolcanoSlot(group, colliders, bx, bz, cx, cz, gx, gz, idx, animations) {
    const a = getVolcanoAssets();
    const seed = gx * 53.7 + gz * 97.3;

    if (volcanoHash(seed + 0.5) < 0.32) {
        const h = 44 + volcanoHash(seed + 1.2) * 24;
        const r = 31 + volcanoHash(seed + 2.4) * 3;
        const rot = volcanoHash(seed + 3.6) * Math.PI * 2;
        const peakY = h * 0.5;

        const mountain = new THREE.Mesh(a.mountainGeo, a.mountainMat);
        mountain.scale.set(r, h, r);
        mountain.position.set(bx, 0, bz);
        mountain.rotation.y = rot;

        const craterY = peakY - h * 0.045;
        const poolOuter = new THREE.Mesh(a.lavaPoolGeo, a.lavaOuterMat);
        poolOuter.scale.set(r * 0.29, 1, r * 0.29);
        poolOuter.position.set(bx, craterY, bz);

        const poolCore = new THREE.Mesh(a.lavaPoolGeo, a.lavaCoreMat);
        poolCore.scale.set(r * 0.19, 1, r * 0.19);
        poolCore.position.set(bx, craterY + 0.08, bz);

        group.add(mountain, poolOuter, poolCore);
        addVolcanoSmokeAndEmbers(group, animations, bx, bz, craterY, seed);
        addBurnedTrees(group, a, bx, bz, seed, 5, r * 0.96);

        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(bx, peakY * 0.45, bz),
            new THREE.Vector3(r * 1.25, peakY * 0.9, r * 1.25)
        ));
    } else {
        addBurnedTrees(group, a, bx, bz, seed, 11, 0);
    }
}
