import * as THREE from 'three';

let cachedVillaAssets = null;

function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;
    cachedVillaAssets = {
        unitBox: new THREE.BoxGeometry(1, 1, 1),
        trunkGeo: new THREE.CylinderGeometry(0.24, 0.42, 3.0, 5),
        crownGeo: new THREE.ConeGeometry(2.2, 7.0, 6),
        trunkMat: new THREE.MeshStandardMaterial({ color: 0x4e270a, roughness: 0.95 }),
        pineMat: new THREE.MeshStandardMaterial({ color: 0x145a32, flatShading: true }),
        walls: [0xfdfefe, 0xfef5e7, 0xebf5fb, 0xf9ebea],
        roofs: [0xa93226, 0x784212, 0x1f618d, 0x515a5a]
    };
    return cachedVillaAssets;
}

export function buildVillasSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    [[-15, -15], [15, -15], [-15, 15], [15, 15]].forEach(([ox, oz], sIdx) => {
        const w = sIdx % 2 === 0 ? 11 : 8.5, h = sIdx % 2 === 0 ? 5.2 : 4.0, d = sIdx % 2 === 0 ? 9.5 : 8.0;
        const m = new THREE.Mesh(a.unitBox, new THREE.MeshStandardMaterial({ color: a.walls[(idx + sIdx) % 4], roughness: 0.7 }));
        m.scale.set(w, h, d); m.position.set(bx + ox, h / 2, bz + oz);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), new THREE.MeshStandardMaterial({ color: a.roofs[(idx + sIdx + 1) % 4] }));
        roof.position.set(bx + ox, h + h * 0.27, bz + oz); roof.rotation.y = Math.PI / 4;
        group.add(m, roof); colliders.push(new THREE.Box3().setFromObject(m));
    });
    [[0, 0], [-22, 0], [22, 0]].forEach(([tx, tz]) => {
        const t = new THREE.Mesh(a.trunkGeo, a.trunkMat); t.position.set(bx + tx, 1.3, bz + tz);
        const c = new THREE.Mesh(a.crownGeo, a.pineMat); c.position.set(bx + tx, 4.8, bz + tz);
        group.add(t, c);
    });
}
