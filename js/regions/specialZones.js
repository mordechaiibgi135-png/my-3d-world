import * as THREE from 'three';

const specialUnitBox = new THREE.BoxGeometry(1, 1, 1);
const specialUnitPlane = new THREE.PlaneGeometry(1, 1);

function addSpecialBox(group, colliders, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(specialUnitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

export function buildCivicSlot(group, colliders, bx, bz, idx) {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
    const domeMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.3, roughness: 0.4 });
    const lawnMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.9 });

    const lawn = new THREE.Mesh(specialUnitPlane, lawnMat);
    lawn.scale.set(56, 56, 1); lawn.rotation.x = -Math.PI / 2; lawn.position.set(bx, 0.08, bz);
    group.add(lawn);

    if (idx % 2 === 0) {
        addSpecialBox(group, colliders, bx, 6, bz, 26, 12, 18, wallMat);
        addSpecialBox(group, colliders, bx, 12.6, bz, 28, 1.2, 20, trimMat, false);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(6, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat);
        dome.position.set(bx, 13.2, bz);
        group.add(dome);
    } else {
        addSpecialBox(group, colliders, bx - 10, 5, bz, 14, 10, 22, wallMat);
        addSpecialBox(group, colliders, bx + 10, 7, bz, 14, 14, 22, trimMat);
    }
}

export function buildAirportChunk(group, colliders, wx, wz, cx, cz, chunkSize) {
    const tarmacMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const termMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.8, roughness: 0.1 });

    const ground = new THREE.Mesh(specialUnitPlane, tarmacMat);
    ground.scale.set(chunkSize, chunkSize, 1); ground.rotation.x = -Math.PI / 2; ground.position.set(wx, 0.05, wz);
    group.add(ground);

    for (let s = -55; s <= 55; s += 22) {
        const dash = new THREE.Mesh(specialUnitPlane, stripeMat);
        dash.scale.set(1.6, 11, 1); dash.rotation.x = -Math.PI / 2; dash.position.set(wx - 30, 0.1, wz + s);
        group.add(dash);
    }

    if ((Math.abs(cx) + Math.abs(cz)) % 2 === 0) {
        addSpecialBox(group, colliders, wx + 35, 7, wz, 26, 14, 70, termMat);
        addSpecialBox(group, colliders, wx + 21.8, 7, wz, 0.5, 9, 64, glassMat, false);
        addSpecialBox(group, colliders, wx + 35, 19, wz - 22, 10, 12, 10, glassMat);
    }
}

export function buildSeaportChunk(group, colliders, wx, wz, cx, cz, waterMat) {
    const water = new THREE.Mesh(specialUnitPlane, waterMat);
    water.scale.set(150, 150, 1); water.rotation.x = -Math.PI / 2; water.position.set(wx, 0.02, wz);
    group.add(water);

    const dockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const craneMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
    const contMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.6 });

    addSpecialBox(group, colliders, wx - 42, 1.2, wz, 66, 2.4, 150, dockMat);
    addSpecialBox(group, colliders, wx - 50, 4.0, wz - 30, 12, 3.2, 28, contMat);
    addSpecialBox(group, colliders, wx - 50, 4.0, wz + 30, 12, 3.2, 28, contMat);

    addSpecialBox(group, colliders, wx - 16, 14, wz, 2.4, 26, 2.4, craneMat, false);
    addSpecialBox(group, colliders, wx + 2, 26, wz, 46, 2.2, 2.6, craneMat, false);
}
