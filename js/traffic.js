import * as THREE from 'three';

const _carDir = new THREE.Vector3();

export class TrafficSystem {
    constructor(scene) {
        this.scene = scene;
        this.pedestrians = [];
        this.trafficCars = [];

        this.sharedAssets = {
            skinMat: new THREE.MeshLambertMaterial({ color: 0xf1c27d }),
            pantsMat: new THREE.MeshLambertMaterial({ color: 0x2c3e50 }),
            bodyGeo: new THREE.CapsuleGeometry(0.36, 0.62, 4, 8),
            headGeo: new THREE.SphereGeometry(0.28, 8, 8),
            limbGeo: new THREE.CapsuleGeometry(0.12, 0.58, 3, 6),
            glassMat: new THREE.MeshLambertMaterial({ color: 0x1c2833 }),
            tireMat: new THREE.MeshLambertMaterial({ color: 0x181818 }),
            headLightMat: new THREE.MeshBasicMaterial({ color: 0xfff3b0 }),
            tailLightMat: new THREE.MeshBasicMaterial({ color: 0xff2222 }),
            chassisGeo: new THREE.BoxGeometry(2.1, 0.6, 4.3),
            cabinGeo: new THREE.BoxGeometry(1.75, 0.58, 2.1),
            hlGeo: new THREE.BoxGeometry(0.4, 0.16, 0.1),
            tlGeo: new THREE.BoxGeometry(0.45, 0.16, 0.1),
            wheelGeo: new THREE.CylinderGeometry(0.4, 0.4, 0.34, 10)
        };
        this.sharedAssets.wheelGeo.rotateZ(Math.PI / 2);

        this.spawnCrosswalkPedestrians();
        this.spawnTrafficCars();
    }

    spawnCrosswalkPedestrians() {
        const shirtColors = [0xc0392b, 0x8e44ad, 0x27ae60, 0xd35400, 0x16a085, 0x2980b9];
        const crosswalks = [
            { x: -4, z: 7.2, axis: 'x', min: -4.5, max: 4.5, dir: 1 },
            { x: 4, z: -7.2, axis: 'x', min: -4.5, max: 4.5, dir: -1 },
            { x: 7.2, z: -4, axis: 'z', min: -4.5, max: 4.5, dir: 1 },
            { x: -7.2, z: 4, axis: 'z', min: -4.5, max: 4.5, dir: -1 }
        ];

        for (let idx = 0; idx < crosswalks.length; idx++) {
            const cw = crosswalks[idx];
            const ped = this.createPedestrianMesh(shirtColors[idx % shirtColors.length]);
            ped.group.position.set(cw.x, 0.18, cw.z);
            ped.group.rotation.y = cw.axis === 'x' ? (cw.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (cw.dir > 0 ? 0 : Math.PI);
            this.scene.add(ped.group);

            this.pedestrians.push({
                ...ped,
                ...cw,
                speed: 0.035,
                walkTime: Math.random() * 10
            });
        }
    }

    createPedestrianMesh(shirtColor) {
        const a = this.sharedAssets;
        const group = new THREE.Group();
        const shirtMat = new THREE.MeshLambertMaterial({ color: shirtColor });

        const body = new THREE.Mesh(a.bodyGeo, shirtMat);
        body.position.y = 1.22;
        group.add(body);

        const head = new THREE.Mesh(a.headGeo, a.skinMat);
        head.position.y = 2.0;
        group.add(head);

        const createLimb = (x, y) => {
            const pivot = new THREE.Group();
            pivot.position.set(x, y, 0);
            const mesh = new THREE.Mesh(a.limbGeo, a.pantsMat);
            mesh.position.y = -0.29;
            pivot.add(mesh);
            return pivot;
        };

        const leftLeg = createLimb(-0.18, 0.78);
        const rightLeg = createLimb(0.18, 0.78);
        group.add(leftLeg, rightLeg);

        return { group, leftLeg, rightLeg };
    }

    spawnTrafficCars() {
        const carConfigs = [
            { x: -2.5, z: -120, rotY: 0, color: 0x2980b9, axis: 'z', limit: 350 },
            { x: 2.5, z: 160, rotY: Math.PI, color: 0xf39c12, axis: 'z', limit: 350 },
            { x: -120, z: 77.5, rotY: Math.PI / 2, color: 0x8e44ad, axis: 'x', limit: 350 },
            { x: 220, z: 72.5, rotY: -Math.PI / 2, color: 0x27ae60, axis: 'x', limit: 350 }
        ];

        for (let i = 0; i < carConfigs.length; i++) {
            const cfg = carConfigs[i];
            const mesh = this.createTrafficCarMesh(cfg.color);
            mesh.position.set(cfg.x, 0.18, cfg.z);
import * as THREE from 'three';

const _carDir = new THREE.Vector3();

export class TrafficSystem {
    constructor(scene) {
        this.scene = scene;
        this.pedestrians = [];
        this.trafficCars = [];

        this.sharedAssets = {
            skinMat: new THREE.MeshLambertMaterial({ color: 0xf1c27d }),
            pantsMat: new THREE.MeshLambertMaterial({ color: 0x2c3e50 }),
            bodyGeo: new THREE.CapsuleGeometry(0.36, 0.62, 4, 8),
            headGeo: new THREE.SphereGeometry(0.28, 8, 8),
            limbGeo: new THREE.CapsuleGeometry(0.12, 0.58, 3, 6),
            glassMat: new THREE.MeshLambertMaterial({ color: 0x1c2833 }),
            tireMat: new THREE.MeshLambertMaterial({ color: 0x181818 }),
            headLightMat: new THREE.MeshBasicMaterial({ color: 0xfff3b0 }),
            tailLightMat: new THREE.MeshBasicMaterial({ color: 0xff2222 }),
            chassisGeo: new THREE.BoxGeometry(2.1, 0.6, 4.3),
            cabinGeo: new THREE.BoxGeometry(1.75, 0.58, 2.1),
            hlGeo: new THREE.BoxGeometry(0.4, 0.16, 0.1),
            tlGeo: new THREE.BoxGeometry(0.45, 0.16, 0.1),
            wheelGeo: new THREE.CylinderGeometry(0.4, 0.4, 0.34, 10)
        };
        this.sharedAssets.wheelGeo.rotateZ(Math.PI / 2);

        this.spawnCrosswalkPedestrians();
        this.spawnTrafficCars();
    }

    spawnCrosswalkPedestrians() {
        const shirtColors = [0xc0392b, 0x8e44ad, 0x27ae60, 0xd35400, 0x16a085, 0x2980b9];
        const crosswalks = [
            { x: -4, z: 7.2, axis: 'x', min: -4.5, max: 4.5, dir: 1 },
            { x: 4, z: -7.2, axis: 'x', min: -4.5, max: 4.5, dir: -1 },
            { x: 7.2, z: -4, axis: 'z', min: -4.5, max: 4.5, dir: 1 },
            { x: -7.2, z: 4, axis: 'z', min: -4.5, max: 4.5, dir: -1 }
        ];

        for (let idx = 0; idx < crosswalks.length; idx++) {
            const cw = crosswalks[idx];
            const ped = this.createPedestrianMesh(shirtColors[idx % shirtColors.length]);
            ped.group.position.set(cw.x, 0.18, cw.z);
            ped.group.rotation.y = cw.axis === 'x' ? (cw.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (cw.dir > 0 ? 0 : Math.PI);
            this.scene.add(ped.group);

            this.pedestrians.push({
                ...ped,
                ...cw,
                speed: 0.035,
                walkTime: Math.random() * 10
            });
        }
    }

    createPedestrianMesh(shirtColor) {
        const a = this.sharedAssets;
        const group = new THREE.Group();
        const shirtMat = new THREE.MeshLambertMaterial({ color: shirtColor });

        const body = new THREE.Mesh(a.bodyGeo, shirtMat);
        body.position.y = 1.22;
        group.add(body);

        const head = new THREE.Mesh(a.headGeo, a.skinMat);
        head.position.y = 2.0;
        group.add(head);

        const createLimb = (x, y) => {
            const pivot = new THREE.Group();
            pivot.position.set(x, y, 0);
            const mesh = new THREE.Mesh(a.limbGeo, a.pantsMat);
            mesh.position.y = -0.29;
            pivot.add(mesh);
            return pivot;
        };

        const leftLeg = createLimb(-0.18, 0.78);
        const rightLeg = createLimb(0.18, 0.78);
        group.add(leftLeg, rightLeg);

        return { group, leftLeg, rightLeg };
    }

    spawnTrafficCars() {
        const carConfigs = [
            { x: -2.5, z: -120, rotY: 0, color: 0x2980b9, axis: 'z', limit: 350 },
            { x: 2.5, z: 160, rotY: Math.PI, color: 0xf39c12, axis: 'z', limit: 350 },
            { x: -120, z: 77.5, rotY: Math.PI / 2, color: 0x8e44ad, axis: 'x', limit: 350 },
            { x: 220, z: 72.5, rotY: -Math.PI / 2, color: 0x27ae60, axis: 'x', limit: 350 }
        ];

        for (let i = 0; i < carConfigs.length; i++) {
            const cfg = carConfigs[i];
            const mesh = this.createTrafficCarMesh(cfg.color);
            mesh.position.set(cfg.x, 0.18, cfg.z);
