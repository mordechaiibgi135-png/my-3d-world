import * as THREE from 'three';

let cachedMtnAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function getMtnAssets() {
    if (cachedMtnAssets) return cachedMtnAssets;

    const rockGeo = markShared(new THREE.ConeGeometry(1, 1, 9));
    const snowCapGeo = markShared(new THREE.ConeGeometry(1, 1, 9));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.18, 0.34, 3.0, 6));
    const tierGeo = markShared(new THREE.ConeGeometry(1.0, 1.0, 7));

    const rockMidMat = markShared(new THREE.MeshStandardMaterial({ color: 0x64748b, flatShading: true, roughness: 0.88 }));
    const snowMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, flatShading: true, roughness: 0.75 }));
    const snowParticleMat = markShared(new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.55,
        transparent: true,
        opacity: 0.85,
        depthWrite: false
    }));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.9 }));
    const frostedPineMats = [
        markShared(new THREE.MeshStandardMaterial({ color: 0xdbeafe, flatShading: true, roughness: 0.8 })),
        markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, flatShading: true, roughness: 0.8 })),
        markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, flatShading: true, roughness: 0.82 }))
    ];

    cachedMtnAssets = {
        rockGeo, snowCapGeo, trunkGeo, tierGeo,
        rockMidMat, snowMat, snowParticleMat, trunkMat, frostedPineMats
    };
    return cachedMtnAssets;
}

function mtnHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

function addSnowfall(group, animations, bx, bz, seed, maxHeight) {
    const a = getMtnAssets();
    const count = 90;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
        positions[i * 3] = bx + (mtnHash(seed + i * 7.1) - 0.5) * 74;
        positions[i * 3 + 1] = mtnHash(seed + i * 13.7) * maxHeight;
        positions[i * 3 + 2] = bz + (mtnHash(seed + i * 19.3) - 0.5) * 74;
        speeds[i] = 3.5 + mtnHash(seed + i * 29.1) * 3.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const snowPoints = new THREE.Points(geo, a.snowParticleMat);
    snowPoints.frustumCulled = false;
    group.add(snowPoints);

    if (animations) {
        animations.push((dt = 0.016, time = 0) => {
            const posAttr = geo.attributes.position;
            const arr = posAttr.array;
            for (let i = 0; i < count; i++) {
                const idx = i * 3;
                arr[idx] += Math.sin(time * 1.4 + i) * 0.6 * dt;
                arr[idx + 1] -= speeds[i] * dt;
                arr[idx + 2] += Math.cos(time * 1.1 + i) * 0.6 * dt;
                if (arr[idx + 1] < 0.2) {
                    arr[idx + 1] = maxHeight;
                }
            }
            posAttr.needsUpdate = true;
        });
    }
}

export function buildMountainsSlot(group, bx, bz, cx, cz, gx, gz, idx, animations) {
    const a = getMtnAssets();
    const cellSeed = gx * 41.3 + gz * 89.7;

    if ((Math.abs(gx + gz) % 2) === 0) {
        const h = 56 + ((Math.abs((cx + idx) * 19 + cz * 31)) % 34);
        const r = 34;
        const rot = mtnHash(cellSeed + 3.1) * Math.PI * 2;

        const peak = new THREE.Mesh(a.rockGeo, a.rockMidMat);
        peak.scale.set(r, h, r * 0.94);
        peak.position.set(bx, h / 2, bz);
        peak.rotation.y = rot;

        const snowH = h * 0.53;
        const snow = new THREE.Mesh(a.snowCapGeo, a.snowMat);
        snow.scale.set(r * 0.54, snowH, r * 0.51);
        snow.position.set(bx, h - snowH / 2 + 0.15, bz);
        snow.rotation.y = rot;

        group.add(peak, snow);
        addSnowfall(group, animations, bx, bz, cellSeed + 99, h + 15);
    } else {
        const groups = [[], [], []];
        const placed = [];

        for (let i = 0; i < 60; i++) {
            const r1 = mtnHash(cellSeed + i * 17.3);
            const r2 = mtnHash(cellSeed + i * 31.1 + 4.2);
            const r3 = mtnHash(cellSeed + i * 53.7 + 8.1);
            const r4 = mtnHash(cellSeed + i * 67.9 + 1.9);

            const px = bx + (r1 - 0.5) * 56;
            const pz = bz + (r2 - 0.5) * 56;
            const s = 0.52 + r3 * 0.36;
            const hScale = s * (0.9 + r4 * 0.4);
            const radius = 2.25 * s;

            let overlaps = false;
            for (let j = 0; j < placed.length; j++) {
                const other = placed[j];
                const minDist = radius + other.radius + 0.5;
                const dx = px - other.x;
                const dz = pz - other.z;
                if (dx * dx + dz * dz < minDist * minDist) {
                    overlaps = true;
                    break;
                }
            }

            if (!overlaps && placed.length < 18) {
                const tree = { x: px, z: pz, s, hScale };
                placed.push({ ...tree, radius });
                groups[i % 3].push(tree);
            }
        }

        const dummy = new THREE.Object3D();
        if (placed.length > 0) {
            const trunks = new THREE.InstancedMesh(a.trunkGeo, a.trunkMat, placed.length);
            placed.forEach((t, i) => {
                dummy.rotation.set(0, t.x, 0);
                dummy.position.set(t.x, 1.45 * t.hScale, t.z);
                dummy.scale.set(t.s, t.hScale, t.s);
                dummy.updateMatrix();
                trunks.setMatrixAt(i, dummy.matrix);
            });
            group.add(trunks);
        }

        groups.forEach((list, gIdx) => {
            if (list.length === 0) return;
            const crowns = new THREE.InstancedMesh(a.tierGeo, a.frostedPineMats[gIdx], list.length * 3);
            list.forEach((t, i) => {
                dummy.rotation.set(0, t.z, 0);
                const tiers = [
                    { y: 3.3, r: 2.2, h: 2.6 },
                    { y: 4.9, r: 1.7, h: 2.4 },
                    { y: 6.4, r: 1.15, h: 2.1 }
                ];
                tiers.forEach((tier, tIdx) => {
                    dummy.position.set(t.x, tier.y * t.hScale, t.z);
                    dummy.scale.set(tier.r * t.s, tier.h * t.hScale, tier.r * t.s);
                    dummy.updateMatrix();
                    crowns.setMatrixAt(i * 3 + tIdx, dummy.matrix);
                });
            });
            group.add(crowns);
        });

        addSnowfall(group, animations, bx, bz, cellSeed + 199, 45);
    }
}
