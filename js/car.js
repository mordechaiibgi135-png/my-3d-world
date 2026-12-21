import * as THREE from 'three';

const _carBox = new THREE.Box3();
const _carCenter = new THREE.Vector3();
const _carSize = new THREE.Vector3(2.3, 1.8, 4.5);
const _forwardVec = new THREE.Vector3(0, 0, 1);
const _nextPos = new THREE.Vector3();

export class Car {
    constructor(scene, x, z) {
        this.scene = scene;
        this.speed = 0;
        this.maxSpeed = 0.95;
        this.acceleration = 0.03;
        this.friction = 0.96;
        this.turnSpeed = 0.04;
        this.verticalVelocity = 0;
        this.wheels = [];
        this.headLightMat = null;

        this.mesh = this.createCarMesh();
        this.mesh.position.set(x, 0, z);
        this.scene.add(this.mesh);
    }

    createCarMesh() {
        const group = new THREE.Group();

        const bodyMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, metalness: 0.5, roughness: 0.3 });
        const glassMat = new THREE.MeshStandardMaterial({ color: 0x1c2833, metalness: 0.8, roughness: 0.15 });
        const bumperMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
        this.headLightMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xfff3b0, emissiveIntensity: 0.6 });
        const tailLightMat = new THREE.MeshLambertMaterial({ color: 0xff0000, emissive: 0xaa0000, emissiveIntensity: 0.6 });

        const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 4.5), bodyMat);
        chassis.position.y = 0.58;
        chassis.castShadow = true;
        group.add(chassis);

        const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.25, 1.4), bodyMat);
        hood.position.set(0, 0.86, 1.45);
        hood.rotation.x = 0.08;
        group.add(hood);

        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.6, 2.2), glassMat);
        cabin.position.set(0, 1.12, -0.25);
        cabin.castShadow = true;
        group.add(cabin);

        const roof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 1.6), bodyMat);
        roof.position.set(0, 1.44, -0.35);
        group.add(roof);

        const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.3, 0.35), bumperMat);
        frontBumper.position.set(0, 0.42, 2.25);
        const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.3, 0.35), bumperMat);
        rearBumper.position.set(0, 0.42, -2.25);
        
        const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.4), bumperMat);
        spoiler.position.set(0, 1.15, -2.1);
        group.add(frontBumper, rearBumper, spoiler);

        const hlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.1), this.headLightMat);
        hlLeft.position.set(-0.72, 0.68, 2.26);
        const hlRight = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.1), this.headLightMat);
        hlRight.position.set(0.72, 0.68, 2.26);

        const tlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.1), tailLightMat);
        tlLeft.position.set(-0.7, 0.68, -2.26);
        const tlRight = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.1), tailLightMat);
        tlRight.position.set(0.7, 0.68, -2.26);
        group.add(hlLeft, hlRight, tlLeft, tlRight);

        const tireMat = new THREE.MeshLambertMaterial({ color: 0x181818 });
        const rimMat = new THREE.MeshLambertMaterial({ color: 0xd0d3d4 });

        const wheelPositions = [
            [-1.12, 0.42, 1.35],
            [1.12, 0.42, 1.35],
            [-1.12, 0.42, -1.35],
            [1.12, 0.42, -1.35]
        ];

        const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.36, 12);
        tireGeo.rotateZ(Math.PI / 2);
        const rimGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.38, 10);
        rimGeo.rotateZ(Math.PI / 2);

        wheelPositions.forEach(pos => {
            const wheelGroup = new THREE.Group();
            wheelGroup.position.set(...pos);

            const tire = new THREE.Mesh(tireGeo, tireMat);
            const rim = new THREE.Mesh(rimGeo, rimMat);

            wheelGroup.add(tire, rim);
            group.add(wheelGroup);
            this.wheels.push(wheelGroup);
        });

        return group;
    }
