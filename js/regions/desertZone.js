import * as THREE from 'three';

let cachedDesertAssets = null;

function getDesertAssets() {
    if (cachedDesertAssets) return cachedDesertAssets;

    const baseConeGeo = new THREE.CylinderGeometry(0.74, 1.0, 1, 8);
    const midConeGeo = new THREE.CylinderGeometry(0.50, 0.74, 1, 8);
    const capConeGeo = new THREE.CylinderGeometry(0.42, 0.50, 1, 8);

    const stemGeo = new THREE.CylinderGeometry(0.32, 0.4, 4.0, 7);
    const armLGeo = new THREE.CylinderGeometry(0.24, 0.26, 1.6, 6);
    const armRGeo = new THREE.CylinderGeometry(0.24, 0.26, 1.3, 6);

    const cliffBaseMat = new THREE.MeshStandardMaterial({ color: 0x9c3d24, flatShading: true });
    const cliffMidMat = new THREE.MeshStandardMaterial({ color: 0xb85032, flatShading: true });
    const cliffCapMat = new THREE.MeshStandardMaterial({ color: 0xd46a43, flatShading: true });
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.8 });

    cachedDesertAssets = {
        baseConeGeo, midConeGeo, capConeGeo, stemGeo, armLGeo, armRGeo,
        cliffBaseMat, cliffMidMat, cliffCapMat, cactusMat
    };
    return cachedDesertAssets;
}

function desertHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

function addCanyonCliff(group, colliders, x, z, radius, height, rotY, a) {
    const h1 = height * 0.55;
    const h2 = height * 0.45;

    const b1 = new THREE.Mesh(a.baseConeGeo, a.cliffBaseMat);
    b1.scale.set(radius, h1, radius * 0.94);
    b1.position.set(x, h1 / 2, z);
    b1.rotation.y = rotY;

    const b2 = new THREE.Mesh(a.midConeGeo, a.cliffMidMat);
    b2.scale.set(radius, h2, radius * 0.94);
    b2.position.set(x, h1 + h2 / 2, z);
    b2.rotation.y = rotY;

    const cap = new THREE.Mesh(a.capConeGeo, a.cliffCapMat);
    cap.scale.set(radius, 0.9, radius * 0.94);
    cap.position.set(x, height + 0.45, z);
    cap.rotation.y = rotY;

    group.add(b1, b2, cap);
    colliders.push(new THREE.Box3().setFromObject(b1));
}

function addCactus(group, x, z, scale, rotY, a) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.set(scale, scale, scale);
    g.rotation.y = rotY;

    const stem = new THREE.Mesh(a.stemGeo, a.cactusMat);
    stem.position.y = 2.0;
    const armL = new THREE.Mesh(a.armLGeo, a.cactusMat);
    armL.position.set(-0.65, 2.4, 0);
    const armR = new THREE.Mesh(a.armRGeo, a.cactusMat);
    armR.position.set(0.65, 1.9, 0);

    g.add(stem, armL, armR);
    group.add(g);
}

export function buildDesertSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getDesertAssets();
    const cellSeed = gx * 53.7 + gz * 97.3 + idx * 19.1;

    const cliffCount = 1 + Math.floor(desertHash(cellSeed) * 3);
    const cliffs = [];

    for (let i = 0; i < cliffCount; i++) {
        const r1 = desertHash(cellSeed + i * 17.3 + 2.1);
        const r2 = desertHash(cellSeed + i * 31.7 + 5.4);
        const r3 = desertHash(cellSeed + i * 47.9 + 8.8);
        const r4 = desertHash(cellSeed + i * 61.3 + 1.2);

        const radius = 9.0 + r3 * 7.5;
        const height = 11 + Math.floor(r4 * 17);
        const maxOff = 27 - radius;
        const cx = bx + (r1 - 0.5) * 2 * maxOff;
        const cz = bz + (r2 - 0.5) * 2 * maxOff;

        const tooClose = cliffs.some(c => Math.hypot(cx - c.x, cz - c.z) < (radius + c.r + 2));
        if (!tooClose) {
            cliffs.push({ x: cx, z: cz, r: radius });
            addCanyonCliff(group, colliders, cx, cz, radius, height, r1 * Math.PI * 2, a);
        }
    }

    const cactusCount = 2 + Math.floor(desertHash(cellSeed + 9.9) * 5);
    for (let i = 0; i < cactusCount; i++) {
        const r1 = desertHash(cellSeed + i * 23.1 + 11.4);
        const r2 = desertHash(cellSeed + i * 39.7 + 15.2);
        const r3 = desertHash(cellSeed + i * 57.3 + 19.8);

        const px = bx + (r1 - 0.5) * 52;
        const pz = bz + (r2 - 0.5) * 52;

        const insideCliff = cliffs.some(c => Math.hypot(px - c.x, pz - c.z) < (c.r + 1.5));
        if (!insideCliff) {
            addCactus(group, px, pz, 0.55 + r3 * 0.5, r2 * Math.PI * 2, a);
        }
    }
}
