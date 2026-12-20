import * as THREE from 'three';

let cachedForestAssets = null;

function createForestGrassTextures() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    const b = document.createElement('canvas');
    b.width = size; b.height = size;
    const bCtx = b.getContext('2d');

    // בסיס דשא ירוק-יער כהה ועמוק במיוחד (#173322)
    ctx.fillStyle = '#173322';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 24; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 50 + (i % 4) * 22;
        const grad = ctx.createRadialGradient(px, py, 6, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(12, 28, 18, 0.55)' : 'rgba(32, 68, 46, 0.40)');
        grad.addColorStop(1, 'rgba(23, 51, 34, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = 0; i < 6500; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 55 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 55 + size) % size;
        const t = i % 5;
        if (t === 0) ctx.fillStyle = 'rgba(10, 22, 14, 0.75)';
        else if (t === 1) ctx.fillStyle = 'rgba(36, 76, 51, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(28, 60, 40, 0.65)';
        else ctx.fillStyle = 'rgba(16, 36, 24, 0.65)';

        ctx.fillRect(x, y, 1.5, 3.4);

        bCtx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
        bCtx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);

    const bumpTex = new THREE.CanvasTexture(b);
    bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(3, 3);

    return { mapTex, bumpTex };
}

function getForestAssets() {
    if (cachedForestAssets) return cachedForestAssets;

    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const { mapTex, bumpTex } = createForestGrassTextures();
    const grassMat = new THREE.MeshStandardMaterial({
        map: mapTex,
        bumpMap: bumpTex,
        bumpScale: 0.45,
        roughness: 0.95
    });

    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 3.0, 6);
    const tierGeo = new THREE.ConeGeometry(1.0, 1.0, 7);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });

    const pineMats = [
        new THREE.MeshStandardMaterial({ color: 0x264e36, flatShading: true, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0x2f5e41, flatShading: true, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0x386b4b, flatShading: true, roughness: 0.85 })
    ];

    cachedForestAssets = { unitPlane, grassMat, trunkGeo, tierGeo, trunkMat, pineMats };
    return cachedForestAssets;
}
function hash2D(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

export function buildForestSlot(group, wx, wz, bx, bz, gx, gz) {
    const assets = getForestAssets();

    const grass = new THREE.Mesh(assets.unitPlane, assets.grassMat);
    grass.scale.set(75, 75, 1);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(bx, 0.04, bz);
    group.add(grass);

    const groups = [[], [], []];
    const placed = [];

    const cellSeed = gx * 73.1 + gz * 151.7;

    for (let i = 0; i < 420; i++) {
        const r1 = hash2D(cellSeed + i * 13.37);
        const r2 = hash2D(cellSeed + i * 29.71 + 5.1);
        const r3 = hash2D(cellSeed + i * 47.19 + 9.3);
        const r4 = hash2D(cellSeed + i * 61.13 + 2.7);

        const px = bx + (r1 - 0.5) * 62;
        const pz = bz + (r2 - 0.5) * 62;
        const s = 0.48 + r3 * 0.42;
        const hScale = s * (0.85 + r4 * 0.45);
        const radius = 2.25 * s;

        let overlaps = false;
        for (let j = 0; j < placed.length; j++) {
            const other = placed[j];
            const minDist = radius + other.radius + 0.35;
            const dx = px - other.x;
            const dz = pz - other.z;
            if (dx * dx + dz * dz < minDist * minDist) {
                overlaps = true;
                break;
            }
        }

        if (!overlaps) {
            const tree = { x: px, z: pz, s, hScale, radius };
            placed.push(tree);
            groups[i % 3].push(tree);
        }
    }

    const dummy = new THREE.Object3D();

    if (placed.length > 0) {
        const trunks = new THREE.InstancedMesh(assets.trunkGeo, assets.trunkMat, placed.length);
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
        const crowns = new THREE.InstancedMesh(assets.tierGeo, assets.pineMats[gIdx], list.length * 3);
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
}
