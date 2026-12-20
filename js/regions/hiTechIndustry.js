import * as THREE from 'three';

export function buildHiTechAndIndustry(scene, b) {

        // החנות הכתומה שהועברה אל מחוץ לעיר (בכניסה למרכז ההייטק)
    b.addBuilding(415, 22, 16, 9, 14, '#d35400', false);
    const sign = new THREE.Mesh(
        new THREE.BoxGeometry(10, 2.5, 1),
        new THREE.MeshStandardMaterial({ color: 0xf1c40f, emissive: 0xd35400 })
    );
    sign.position.set(415, 10.5, 15);
    scene.add(sign);

    // 1. מרכז ההייטק (גורדי שחקים מודרניים במזרח לעיר)
    for (let ix = 0; ix < 4; ix++) {
        for (let iz = 0; iz < 4; iz++) {
            const tx = 460 + ix * 75;
            const tz = -120 + iz * 80;
            if (Math.abs(tz) < 25) continue;

            const h = 65 + ((ix * 17 + iz * 31) % 65);
            b.addBuilding(tx, tz, 26, h, 26, '#1f618d');

            const crown = new THREE.Mesh(
                new THREE.BoxGeometry(20, 8, 20),
                new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x005577 })
            );
            crown.position.set(tx, h + 4, tz);
            scene.add(crown);
        }
    }

    // 2. אזור התעשייה (דרום-מזרח, סמוך למדבר)
    for (let ix = 0; ix < 4; ix++) {
        for (let iz = 0; iz < 3; iz++) {
            const fx = 720 + ix * 85;
            const fz = -620 - iz * 95;
            b.addBuilding(fx, fz, 42, 14, 26, '#566573', false);

            const chimney = new THREE.Mesh(
                new THREE.CylinderGeometry(1.8, 2.6, 36, 12),
                new THREE.MeshStandardMaterial({ color: 0x922b21 })
            );
            chimney.position.set(fx - 16, 18, fz + 16);
            scene.add(chimney);
        }
    }

    // 3. דיונות חול במדבר המזרחי
    const duneMat = new THREE.MeshStandardMaterial({ color: 0xd4ac0d, flatShading: true });
    [[1100, -200, 110, 45], [1400, -600, 140, 60], [1250, 350, 120, 50]].forEach(([x, z, r, h]) => {
        const dune = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), duneMat);
        dune.position.set(x, h / 2, z);
        scene.add(dune);
    });
}
