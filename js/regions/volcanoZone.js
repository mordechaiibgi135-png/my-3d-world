
import * as THREE from 'three';

let cachedVolcanoAssets = null;
const _dummy = new THREE.Object3D();
const _holder = new THREE.Object3D();
const _child = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function getVolcanoAssets() {
    if (cachedVolcanoAssets) return cachedVolcanoAssets;

    const volcanoConeGeo = markShared(new THREE.CylinderGeometry(0.34, 1.0, 1.0, 10, 1, false));
    const craterRimGeo = markShared(new THREE.TorusGeometry(0.35, 0.06, 5, 10));
    craterRimGeo.rotateX(Math.PI / 2);

    const lavaPoolGeo = markShared(new THREE.CircleGeometry(0.31, 10));
    lavaPoolGeo.rotateX(-Math.PI / 2);

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const rockGeo = markShared(new THREE.DodecahedronGeometry(1.0, 0));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.14, 0.28, 3.2, 5));

    const basaltDarkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1c1917, flatShading: true }));
    const basaltMidMat = markShared(new THREE.MeshLambertMaterial({ color: 0x292524, flatShading: true }));
    const charredWoodMat = markShared(new THREE.MeshLambertMaterial({ color: 0x18181b }));

    const lavaBrightMat = markShared(new THREE.MeshBasicMaterial({ color: 0xff5500 }));
    const lavaCoreMat = markShared(new THREE.MeshBasicMaterial({ color: 0xffaa00 }));

    cachedVolcanoAssets = {
        volcanoConeGeo, craterRimGeo, lavaPoolGeo, unitBox, rockGeo, trunkGeo,
        basaltDarkMat, basaltMidMat, charredWoodMat, lavaBrightMat, lavaCoreMat
    };
    return cachedVolcanoAssets;
}

function volcanoHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

export function buildVolcanoSlot(group, colliders, bx, bz, cx, cz, gx, gz, idx) {
    const a = getVolcanoAssets();
    const cellSeed = gx * 53.7 + gz * 97.3;

    if ((Math.abs(gx + gz) % 2) === 0) {
        const h = 54 + ((Math.abs((cx + idx) * 23 + cz * 29)) % 30);
        const r = 34.5;
        const rot = volcanoHash(cellSeed + 2.7) * Math.PI * 2;

        const vg = new THREE.Group();
        vg.position.set(bx, 0, bz);
        vg.rotation.y = rot;
        group.add(vg);

        const cone = new THREE.Mesh(a.volcanoConeGeo, a.basaltDarkMat);
        cone.scale.set(r, h, r * 0.94);
        cone.position.y = h * 0.5;

        const rim = new THREE.Mesh(a.craterRimGeo, a.basaltMidMat);
        rim.scale.set(r, r * 0.94, 14);
        rim.position.y = h + 0.3;

        const lavaPool = new THREE.Mesh(a.lavaPoolGeo, a.lavaBrightMat);
        lavaPool.scale.set(r, 1, r * 0.94);
        lavaPool.position.y = h + 0.15;

        const lavaCore = new THREE.Mesh(a.lavaPoolGeo, a.lavaCoreMat);
        lavaCore.scale.set(r * 0.55, 1, r * 0.52);
        lavaCore.position.y = h + 0.25;

        vg.add(cone, rim, lavaPool, lavaCore);

        const streamCount = 3 + (Math.abs(gx) % 2);
        const outerStreamsIM = new THREE.InstancedMesh(a.unitBox, a.lavaBrightMat, streamCount);
        const innerStreamsIM = new THREE.InstancedMesh(a.unitBox, a.lavaCoreMat, streamCount);

        const topR = r * 0.34;
        const botR = r * 0.96;
        const midR = (topR + botR) * 0.5;
        const run = botR - topR;
        const slopeLen = Math.hypot(run, h);
        const tiltAngle = Math.atan2(run, h);

        for (let s = 0; s < streamCount; s++) {
            const ang = (s / streamCount) * Math.PI * 2 + volcanoHash(cellSeed + s * 9.1) * 0.5;
            _holder.position.set(0, 0, 0);
            _holder.rotation.set(0, ang, 0);
            _holder.scale.set(1, 1, 1);
            _holder.updateMatrix();

            _child.position.set(0, h * 0.5, midR + 0.18);
            _child.rotation.set(tiltAngle, 0, 0);
            _child.scale.set(2.4 + (s % 2) * 0.9, slopeLen, 0.55);
            _child.updateMatrix();
            _dummy.matrix.multiplyMatrices(_holder.matrix, _child.matrix);
            outerStreamsIM.setMatrixAt(s, _dummy.matrix);

            _child.position.set(0, h * 0.5, midR + 0.22);
            _child.scale.set(1.1, slopeLen * 0.96, 0.65);
            _child.updateMatrix();
            _dummy.matrix.multiplyMatrices(_holder.matrix, _child.matrix);
            innerStreamsIM.setMatrixAt(s, _dummy.matrix);
        }

        vg.add(outerStreamsIM, innerStreamsIM);

        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(bx, h * 0.45, bz),
            new THREE.Vector3(r * 1.25, h * 0.9, r * 1.25)
        ));
    } else {
        const rockCount = 12;
        const rocksIM = new THREE.InstancedMesh(a.rockGeo, a.basaltMidMat, rockCount);
        const placed = [];

        for (let i = 0; i < rockCount; i++) {
            const rx = bx + (volcanoHash(cellSeed + i * 11.3) - 0.5) * 58;
            const rz = bz + (volcanoHash(cellSeed + i * 23.7 + 3.1) - 0.5) * 58;
            const sx = 1.6 + volcanoHash(cellSeed + i * 31.9) * 2.4;
            const sy = 1.1 + volcanoHash(cellSeed + i * 41.2) * 1.8;
            const sz = 1.6 + volcanoHash(cellSeed + i * 53.4) * 2.4;

            _dummy.position.set(rx, sy * 0.45, rz);
            _dummy.rotation.set(volcanoHash(i) * 0.5, volcanoHash(i + 2) * 6.28, 0);
            _dummy.scale.set(sx, sy, sz);
            _dummy.updateMatrix();
            rocksIM.setMatrixAt(i, _dummy.matrix);
            placed.push({ x: rx, z: rz, r: Math.max(sx, sz) });

            if (i % 3 === 0) {
                colliders.push(new THREE.Box3().setFromCenterAndSize(
                    new THREE.Vector3(rx, sy * 0.5, rz),
                    new THREE.Vector3(sx * 1.4, sy * 1.2, sz * 1.4)
                ));
            }
        }
        group.add(rocksIM);

        const poolCount = 2 + (Math.abs(gz) % 2);
        const validPools = [];
        for (let p = 0; p < poolCount; p++) {
            const lx = bx + (volcanoHash(cellSeed + 100 + p * 19.7) - 0.5) * 46;
            const lz = bz + (volcanoHash(cellSeed + 130 + p * 29.3) - 0.5) * 46;
            if (placed.some(rk => Math.hypot(rk.x - lx, rk.z - lz) < rk.r + 4.5)) continue;
            validPools.push({
                x: lx,
                z: lz,
                rad: 3.2 + volcanoHash(cellSeed + 160 + p) * 2.6,
                rotY: volcanoHash(p * 7) * Math.PI
            });
        }

        if (validPools.length > 0) {
            const outerPoolsIM = new THREE.InstancedMesh(a.lavaPoolGeo, a.lavaBrightMat, validPools.length);
            const innerPoolsIM = new THREE.InstancedMesh(a.lavaPoolGeo, a.lavaCoreMat, validPools.length);
            validPools.forEach((vp, i) => {
                _dummy.position.set(vp.x, 0.08, vp.z);
                _dummy.rotation.set(0, vp.rotY, 0);
                _dummy.scale.set(vp.rad, 1, vp.rad * 0.85);
                _dummy.updateMatrix();
                outerPoolsIM.setMatrixAt(i, _dummy.matrix);

                _dummy.position.set(vp.x, 0.1, vp.z);
                _dummy.scale.set(vp.rad * 0.55, 1, vp.rad * 0.48);
                _dummy.updateMatrix();
                innerPoolsIM.setMatrixAt(i, _dummy.matrix);
            });
            group.add(outerPoolsIM, innerPoolsIM);
        }

        const treeCount = 5;
        const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.charredWoodMat, treeCount);
        for (let t = 0; t < treeCount; t++) {
            const tx = bx + (volcanoHash(cellSeed + 200 + t * 13.1) - 0.5) * 54;
            const tz = bz + (volcanoHash(cellSeed + 240 + t * 17.9) - 0.5) * 54;
            const sc = 0.8 + volcanoHash(cellSeed + 280 + t) * 0.6;
            _dummy.position.set(tx, 1.5 * sc, tz);
            _dummy.rotation.set((volcanoHash(t + 1) - 0.5) * 0.25, t * 1.4, (volcanoHash(t + 3) - 0.5) * 0.25);
            _dummy.scale.set(sc, sc, sc);
            _dummy.updateMatrix();
            trunksIM.setMatrixAt(t, _dummy.matrix);
        }
        group.add(trunksIM);
    }
}
