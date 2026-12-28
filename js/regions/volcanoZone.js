import * as THREE from 'three';

let cachedAssets = null;
const _dummy = new THREE.Object3D();
const _holder = new THREE.Object3D();
const _child = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function volcanoHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

function deformGeometry(geo, ampXZ, ampY, seed = 1) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const n = Math.sin(x * 3.7 + z * 2.9 + y * 4.1 + seed) * Math.cos(z * 3.3 - x * 2.1 + seed);
        pos.setXYZ(i, x + n * ampXZ, y + n * ampY, z - n * ampXZ);
    }
    geo.computeVertexNormals();
    return markShared(geo);
}

function getVolcanoAssets() {
    if (cachedAssets) return cachedAssets;

    const mainConeGeo = deformGeometry(new THREE.CylinderGeometry(0.28, 1.0, 1.0, 14, 4, false), 0.055, 0.025, 2.1);
    const baseSkirtGeo = deformGeometry(new THREE.CylinderGeometry(0.68, 1.18, 0.34, 14, 2, false), 0.07, 0.02, 5.4);
    const craterRimGeo = deformGeometry(new THREE.TorusGeometry(0.3, 0.055, 6, 14), 0.02, 0.015, 8.2);
    craterRimGeo.rotateX(Math.PI / 2);

    const lavaPoolGeo = markShared(new THREE.CircleGeometry(0.27, 12));
    lavaPoolGeo.rotateX(-Math.PI / 2);

    const rockGeo = deformGeometry(new THREE.DodecahedronGeometry(1.0, 1), 0.14, 0.14, 3.7);
    const fissureGeo = markShared(new THREE.PlaneGeometry(1, 1));
    fissureGeo.rotateX(-Math.PI / 2);

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.09, 0.24, 3.0, 5));
    const branchGeo = markShared(new THREE.CylinderGeometry(0.04, 0.09, 1.3, 4));

    const basaltDarkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1b1715, flatShading: true }));
    const basaltMidMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2c2521, flatShading: true }));
    const ashMat = markShared(new THREE.MeshLambertMaterial({ color: 0x3b332e, flatShading: true }));
    const charredMat = markShared(new THREE.MeshLambertMaterial({ color: 0x161413 }));

    const lavaCrustMat = markShared(new THREE.MeshBasicMaterial({ color: 0x451408 }));
    const lavaOuterMat = markShared(new THREE.MeshBasicMaterial({ color: 0xea3c00 }));
    const lavaCoreMat = markShared(new THREE.MeshBasicMaterial({ color: 0xffb703 }));

    cachedAssets = {
        mainConeGeo, baseSkirtGeo, craterRimGeo, lavaPoolGeo, rockGeo, fissureGeo,
        trunkGeo, branchGeo, basaltDarkMat, basaltMidMat, ashMat, charredMat,
        lavaCrustMat, lavaOuterMat, lavaCoreMat
    };
    return cachedAssets;
}

function addVolcanoMountain(group, colliders, a, bx, bz, seed) {
    const h = 42 + volcanoHash(seed + 1.2) * 26;
    const r = 30 + volcanoHash(seed + 2.4) * 6;
    const vg = new THREE.Group();
    vg.position.set(bx, 0, bz);
    vg.rotation.y = volcanoHash(seed + 3.6) * Math.PI * 2;
    group.add(vg);

    const skirt = new THREE.Mesh(a.baseSkirtGeo, a.ashMat);
    skirt.scale.set(r, h, r * 0.92);
    skirt.position.y = h * 0.16;

    const cone = new THREE.Mesh(a.mainConeGeo, a.basaltDarkMat);
    cone.scale.set(r * 0.86, h, r * 0.82);
    cone.position.y = h * 0.5;

    const rim = new THREE.Mesh(a.craterRimGeo, a.basaltMidMat);
    rim.scale.set(r * 0.86, r * 0.82, 11);
    rim.position.y = h + 0.1;

    const poolOuter = new THREE.Mesh(a.lavaPoolGeo, a.lavaOuterMat);
    poolOuter.scale.set(r * 0.88, 1, r * 0.84);
    poolOuter.position.y = h - 0.15;

    const poolCore = new THREE.Mesh(a.lavaPoolGeo, a.lavaCoreMat);
    poolCore.scale.set(r * 0.48, 1, r * 0.45);
    poolCore.position.y = h - 0.05;

    vg.add(skirt, cone, rim, poolOuter, poolCore);

    const streamCount = 2 + Math.floor(volcanoHash(seed + 4.8) * 3);
    const crustIM = new THREE.InstancedMesh(a.fissureGeo, a.lavaCrustMat, streamCount);
    const outerIM = new THREE.InstancedMesh(a.fissureGeo, a.lavaOuterMat, streamCount);
    const coreIM = new THREE.InstancedMesh(a.fissureGeo, a.lavaCoreMat, streamCount);

    const topR = r * 0.24;
    const botR = r * 0.85;
    const midR = (topR + botR) * 0.5;
    const slopeLen = Math.hypot(botR - topR, h);
    const tilt = Math.atan2(botR - topR, h) - Math.PI / 2;

    for (let s = 0; s < streamCount; s++) {
        const ang = (s / streamCount) * Math.PI * 2 + volcanoHash(seed + s * 7.1) * 0.6;
        const width = 2.2 + volcanoHash(seed + s * 9.3) * 1.4;
        _holder.position.set(0, 0, 0);
        _holder.rotation.set(0, ang, 0);
        _holder.updateMatrix();

        const layers = [
            [crustIM, width * 1.45, slopeLen * 1.02, 0.22],
            [outerIM, width, slopeLen, 0.28],
            [coreIM, width * 0.42, slopeLen * 0.96, 0.34]
        ];
        layers.forEach(([im, w, len, offset]) => {
            _child.position.set(0, h * 0.5, midR + offset);
            _child.rotation.set(tilt, 0, 0);
            _child.scale.set(w, len, 1);
            _child.updateMatrix();
            _dummy.matrix.multiplyMatrices(_holder.matrix, _child.matrix);
            im.setMatrixAt(s, _dummy.matrix);
        });
    }
    vg.add(crustIM, outerIM, coreIM);

    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(bx, h * 0.45, bz),
        new THREE.Vector3(r * 1.35, h * 0.9, r * 1.35)
    ));
}

function addVolcanicPlain(group, colliders, a, bx, bz, seed) {
    const rockCount = 10;
    const rocksIM = new THREE.InstancedMesh(a.rockGeo, a.basaltMidMat, rockCount);
    for (let i = 0; i < rockCount; i++) {
        const rx = bx + (volcanoHash(seed + i * 11.1) - 0.5) * 62;
        const rz = bz + (volcanoHash(seed + i * 17.3) - 0.5) * 62;
        const sx = 1.4 + volcanoHash(seed + i * 23.5) * 3.2;
        const sy = 0.8 + volcanoHash(seed + i * 29.7) * 2.1;
        const sz = 1.4 + volcanoHash(seed + i * 31.9) * 3.2;

        _dummy.position.set(rx, sy * 0.35, rz);
        _dummy.rotation.set(volcanoHash(seed + i) * 0.4, volcanoHash(seed + i + 2) * 6.28, 0);
        _dummy.scale.set(sx, sy, sz);
        _dummy.updateMatrix();
        rocksIM.setMatrixAt(i, _dummy.matrix);

        if (sx > 3.3 && i % 2 === 0) {
            colliders.push(new THREE.Box3().setFromCenterAndSize(
                new THREE.Vector3(rx, sy * 0.45, rz),
                new THREE.Vector3(sx * 1.2, sy * 1.1, sz * 1.2)
            ));
        }
    }
    group.add(rocksIM);

    const fissureCount = 2 + Math.floor(volcanoHash(seed + 50) * 2);
    const crustIM = new THREE.InstancedMesh(a.fissureGeo, a.lavaCrustMat, fissureCount);
    const outerIM = new THREE.InstancedMesh(a.fissureGeo, a.lavaOuterMat, fissureCount);
    const coreIM = new THREE.InstancedMesh(a.fissureGeo, a.lavaCoreMat, fissureCount);

    for (let f = 0; f < fissureCount; f++) {
        const fx = bx + (volcanoHash(seed + 70 + f * 13.7) - 0.5) * 44;
        const fz = bz + (volcanoHash(seed + 90 + f * 19.1) - 0.5) * 44;
        const len = 8 + volcanoHash(seed + 110 + f) * 11;
        const wid = 1.3 + volcanoHash(seed + 130 + f) * 1.1;
        const rotY = volcanoHash(seed + 150 + f) * Math.PI;

        _dummy.rotation.set(0, rotY, 0);
        _dummy.position.set(fx, 0.06, fz);
        _dummy.scale.set(wid * 1.7, 1, len * 1.08);
        _dummy.updateMatrix();
        crustIM.setMatrixAt(f, _dummy.matrix);

        _dummy.position.set(fx, 0.08, fz);
        _dummy.scale.set(wid, 1, len);
        _dummy.updateMatrix();
        outerIM.setMatrixAt(f, _dummy.matrix);

        _dummy.position.set(fx, 0.1, fz);
        _dummy.scale.set(wid * 0.36, 1, len * 0.88);
        _dummy.updateMatrix();
        coreIM.setMatrixAt(f, _dummy.matrix);
    }
    group.add(crustIM, outerIM, coreIM);

    const treeCount = 4;
    const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.charredMat, treeCount);
    const branchesIM = new THREE.InstancedMesh(a.branchGeo, a.charredMat, treeCount);
    for (let t = 0; t < treeCount; t++) {
        const tx = bx + (volcanoHash(seed + 200 + t * 15.3) - 0.5) * 56;
        const tz = bz + (volcanoHash(seed + 230 + t * 21.7) - 0.5) * 56;
        const sc = 0.75 + volcanoHash(seed + 260 + t) * 0.65;
        const tilt = (volcanoHash(seed + t) - 0.5) * 0.25;

        _dummy.position.set(tx, 1.4 * sc, tz);
        _dummy.rotation.set(tilt, t * 1.7, -tilt);
        _dummy.scale.set(sc, sc, sc);
        _dummy.updateMatrix();
        trunksIM.setMatrixAt(t, _dummy.matrix);

        _dummy.position.set(tx + 0.35 * sc, 2.2 * sc, tz);
        _dummy.rotation.set(0.2, t * 1.7, -0.85);
        _dummy.scale.set(sc, sc, sc);
        _dummy.updateMatrix();
        branchesIM.setMatrixAt(t, _dummy.matrix);
    }
    group.add(trunksIM, branchesIM);
}

export function buildVolcanoSlot(group, colliders, bx, bz, cx, cz, gx, gz, idx) {
    const a = getVolcanoAssets();
    const seed = gx * 53.7 + gz * 97.3;
    if (volcanoHash(seed + 0.5) < 0.3) {
        addVolcanoMountain(group, colliders, a, bx, bz, seed);
    } else {
        addVolcanicPlain(group, colliders, a, bx, bz, seed);
    }
}
