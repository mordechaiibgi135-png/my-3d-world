import * as THREE from 'three';

const shopUnitBox = new THREE.BoxGeometry(1, 1, 1);

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const mallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.7, roughness: 0.15 });
    const signMat = new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xf59e0b : 0xec4899 });

    const m1 = new THREE.Mesh(shopUnitBox, mallMat);
    m1.scale.set(36, 12, 22); m1.position.set(bx, 6, bz - 6);
    const m2 = new THREE.Mesh(shopUnitBox, glassMat);
    m2.scale.set(28, 7, 0.4); m2.position.set(bx, 5, bz + 5.2);
    const m3 = new THREE.Mesh(shopUnitBox, signMat);
    m3.scale.set(18, 2.2, 0.5); m3.position.set(bx, 10.5, bz + 5.3);

    group.add(m1, m2, m3);
    colliders.push(new THREE.Box3().setFromObject(m1));
}
