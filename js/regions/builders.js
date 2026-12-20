import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';

export class WorldBuilders {
    constructor(scene, colliders) {
        this.scene = scene;
        this.colliders = colliders;
        const asphaltTex = TextureGenerator.createAsphaltTexture();
        this.roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.85 });
    }

    addBuilding(x, z, width, height, depth, colorHex, hasWindows = true) {
        const tex = hasWindows ? TextureGenerator.createBuildingTexture(colorHex) : null;
        if (tex) tex.repeat.set(Math.max(1, Math.round(width / 10)), Math.max(1, Math.round(height / 16)));

        const mat = new THREE.MeshStandardMaterial({
            color: hasWindows ? 0xffffff : colorHex,
            map: tex,
            roughness: 0.4,
            metalness: 0.2
        });

        const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
        building.position.set(x, height / 2, z);
        building.castShadow = true;
        building.receiveShadow = true;
        this.scene.add(building);

        const rim = new THREE.Mesh(
            new THREE.BoxGeometry(width + 0.5, 0.7, depth + 0.5),
            new THREE.MeshStandardMaterial({ color: 0x2c3e50 })
        );
        rim.position.set(x, height + 0.35, z);
        this.scene.add(rim);

        this.colliders.push(new THREE.Box3().setFromObject(building));
    }

    createRoad(x1, z1, x2, z2, width = 16) {
        const dx = x2 - x1, dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        const road = new THREE.Mesh(new THREE.PlaneGeometry(width, len), this.roadMat);
        road.rotation.x = -Math.PI / 2;
        road.rotation.z = Math.atan2(dx, dz);
        road.position.set((x1 + x2) / 2, 0.14, (z1 + z2) / 2);
        road.receiveShadow = true;
        this.scene.add(road);
    }

    createTree(x, z, isPalm = false) {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, isPalm ? 7 : 4.5, 8), new THREE.MeshStandardMaterial({ color: 0x4e270a }));
        trunk.position.y = isPalm ? 3.5 : 2.25;
        const leavesMat = new THREE.MeshStandardMaterial({ color: isPalm ? 0x2e7d32 : 0x1b5e20, flatShading: true });
        if (isPalm) {
            const top = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.4, 7), leavesMat);
            top.position.y = 7.2;
            g.add(trunk, top);
        } else {
            const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(3), leavesMat);
            b1.position.y = 5.8;
            g.add(trunk, b1);
        }
        this.scene.add(g);
    }
}
