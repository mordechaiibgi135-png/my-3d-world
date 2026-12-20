import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';

export function buildCityChunk(group, colliders, cx, cz, chunkSize) {
    const wx = cx * chunkSize;
    const wz = cz * chunkSize;

    const sidewalk = new THREE.Mesh(
        new THREE.PlaneGeometry(chunkSize, chunkSize),
        new THREE.MeshStandardMaterial({ color: 0x7f8c8d, roughness: 0.85 })
    );
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.set(wx, 0.05, wz);
    sidewalk.receiveShadow = true;
    group.add(sidewalk);

    const unifiedAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.85 });
    const roadW = 16;

    const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(roadW, chunkSize), unifiedAsphaltMat);
    roadNS.rotation.x = -Math.PI / 2;
    roadNS.position.set(wx, 0.11, wz);

    const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(chunkSize, roadW), unifiedAsphaltMat);
    roadEW.rotation.x = -Math.PI / 2;
    roadEW.position.set(wx, 0.115, wz);
    group.add(roadNS, roadEW);

    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let offset = -64; offset <= 64; offset += 16) {
        if (Math.abs(offset) < 16) continue;
        const lNS = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 7), lineMat);
        lNS.rotation.x = -Math.PI / 2;
        lNS.position.set(wx, 0.13, wz + offset);

        const lEW = new THREE.Mesh(new THREE.PlaneGeometry(7, 0.45), lineMat);
        lEW.rotation.x = -Math.PI / 2;
        lEW.position.set(wx + offset, 0.13, wz);
        group.add(lNS, lEW);
    }

    const zebraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    for (let s = -6; s <= 6; s += 2.4) {
        const zN = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.2), zebraMat);
        zN.rotation.x = -Math.PI / 2;
        zN.position.set(wx + s, 0.13, wz + 11);
        const zS = zN.clone();
        zS.position.set(wx + s, 0.13, wz - 11);

        const zE = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.3), zebraMat);
        zE.rotation.x = -Math.PI / 2;
        zE.position.set(wx + 11, 0.13, wz + s);
        const zW = zE.clone();
        zW.position.set(wx - 11, 0.13, wz + s);

        group.add(zN, zS, zE, zW);
    }
        const palette = ['#5d6d7e', '#4a6572', '#6c757d', '#8d99ae', '#566573', '#7f8c8d'];
    [[-38, -38], [38, -38], [-38, 38], [38, 38]].forEach(([qx, qz], idx) => {
        const bx = wx + qx, bz = wz + qz;
        const seed = Math.abs(Math.sin(bx * 12.9 + bz * 78.2));
        addBuilding(group, colliders, bx - 13, bz - 12, 22, 20 + Math.floor(seed * 45), 22, palette[(Math.abs(cx + cz) + idx) % palette.length]);
        addBuilding(group, colliders, bx + 13, bz + 12, 22, 16 + Math.floor(((seed * 3.1) % 1) * 35), 22, palette[(Math.abs(cx - cz) + idx + 1) % palette.length]);
    });

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e272e, metalness: 0.7 });
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const trafficLights = [];
    const lamps = [];

    // 4 רמזורים ממוקמים בדיוק מימין לכל נתיב נסיעה ופונים אל הנהג המתקרב!
    [
        [-9.5, -13.5, Math.PI, false],       // רכב נוסע צפונה (+Z) בנתיב ימין (-X) -> רמזור מימינו
        [9.5, 13.5, 0, false],              // רכב נוסע דרומה (-Z) בנתיב ימין (+X) -> רמזור מימינו
        [-13.5, 9.5, -Math.PI / 2, true],   // רכב נוסע מערבה (+X) בנתיב ימין (+Z) -> רמזור מימינו
        [13.5, -9.5, Math.PI / 2, true]     // רכב נוסע מזרחה (-X) בנתיב ימין (-Z) -> רמזור מימינו
    ].forEach(([tx, tz, rotY, isEW]) => {
        const tlGroup = new THREE.Group();
        tlGroup.position.set(wx + tx, 0.05, wz + tz);
        tlGroup.rotation.y = rotY;

        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.5, 6), poleMat);
        pole.position.y = 2.75;
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5, 0.45), boxMat);
        box.position.y = 5.2;

        const redMat = new THREE.MeshBasicMaterial({ color: 0x330000 });
        const yellowMat = new THREE.MeshBasicMaterial({ color: 0x332200 });
        const greenMat = new THREE.MeshBasicMaterial({ color: 0x003300 });

        const red = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), redMat);
        red.position.set(0, 5.65, 0.22);
        const yellow = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), yellowMat);
        yellow.position.set(0, 5.2, 0.22);
        const green = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), greenMat);
        green.position.set(0, 4.75, 0.22);

        tlGroup.add(pole, box, red, yellow, green);
        group.add(tlGroup);
        trafficLights.push({ redMat, yellowMat, greenMat, isEW });
    });

    [[-9.5, -45, 1], [9.5, 45, -1], [-45, -9.5, 1], [45, 9.5, -1]].forEach(([lx, lz, dir]) => {
        const lGroup = new THREE.Group();
        lGroup.position.set(wx + lx, 0.05, wz + lz);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 7.5, 6), poleMat);
        pole.position.y = 3.75;
        const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffaa00, emissiveIntensity: 0 });
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.4), bulbMat);
        bulb.position.set(dir * 0.8, 7.5, 0);
        lGroup.add(pole, bulb);
        group.add(lGroup);
        lamps.push(bulbMat);
    });

    return { lamps, trafficLights };
}

function addBuilding(group, colliders, x, z, w, h, d, color) {
    const tex = TextureGenerator.createBuildingTexture(color);
    tex.repeat.set(Math.max(1, Math.round(w / 10)), Math.max(1, Math.round(h / 16)));
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.4, metalness: 0.25 })
    );
    mesh.position.set(x, h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.7, d + 0.5), new THREE.MeshStandardMaterial({ color: 0x2c3e50 }));
    rim.position.set(x, h + 0.35, z);
    group.add(rim);

    colliders.push(new THREE.Box3().setFromObject(mesh));
}

