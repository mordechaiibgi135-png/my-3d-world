import * as THREE from 'three';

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

        this.mesh = this.createCarMesh();
        this.mesh.position.set(x, 0, z);
        this.scene.add(this.mesh);
    }

    createCarMesh() {
        const group = new THREE.Group();

        const bodyMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, metalness: 0.6, roughness: 0.25 });
        const glassMat = new THREE.MeshStandardMaterial({ color: 0x1c2833, metalness: 0.9, roughness: 0.1 });
        const bumperMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.7 });
        const headLightMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3b0, emissiveIntensity: 0.8 });
        const tailLightMat = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xaa0000, emissiveIntensity: 0.8 });

        const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 4.5), bodyMat);
        chassis.position.y = 0.58;
        chassis.castShadow = true;
        group.add(chassis);

        const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.25, 1.4), bodyMat);
        hood.position.set(0, 0.86, 1.45);
        hood.rotation.x = 0.08;
        hood.castShadow = true;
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

        const hlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.1), headLightMat);
        hlLeft.position.set(-0.72, 0.68, 2.26);
        const hlRight = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.1), headLightMat);
        hlRight.position.set(0.72, 0.68, 2.26);

        this.headlightBeam = new THREE.SpotLight(0xfff5d6, 0, 45, Math.PI / 5, 0.4, 1);
        this.headlightBeam.position.set(0, 0.8, 2.2);
        const beamTarget = new THREE.Object3D();
        beamTarget.position.set(0, 0.2, 15);
        group.add(beamTarget);
        this.headlightBeam.target = beamTarget;
        group.add(this.headlightBeam);

        const tlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.1), tailLightMat);
        tlLeft.position.set(-0.7, 0.68, -2.26);
        const tlRight = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.1), tailLightMat);
        tlRight.position.set(0.7, 0.68, -2.26);
        group.add(hlLeft, hlRight, tlLeft, tlRight);
                const tireMat = new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.9 });
        const rimMat = new THREE.MeshStandardMaterial({ color: 0xd0d3d4, metalness: 0.85, roughness: 0.2 });

        const wheelPositions = [
            [-1.12, 0.42, 1.35],
            [1.12, 0.42, 1.35],
            [-1.12, 0.42, -1.35],
            [1.12, 0.42, -1.35]
        ];

        wheelPositions.forEach(pos => {
            const wheelGroup = new THREE.Group();
            wheelGroup.position.set(...pos);

            const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.36, 20), tireMat);
            tire.rotation.z = Math.PI / 2;
            tire.castShadow = true;

            const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.38, 16), rimMat);
            rim.rotation.z = Math.PI / 2;

            wheelGroup.add(tire, rim);
            group.add(wheelGroup);
            this.wheels.push(wheelGroup);
        });

        return group;
    }

    checkCollision(nextPos, colliders) {
        if (nextPos.y > 4) return false;

        const carBox = new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(nextPos.x, nextPos.y + 1, nextPos.z),
            new THREE.Vector3(2.3, 1.8, 4.5)
        );

        for (const box of colliders) {
            if (carBox.intersectsBox(box)) {
                return true;
            }
        }
        return false;
    }

    update(controls, colliders = [], isDriven = false, ramps = [], isNight = false) {
        if (this.headlightBeam) {
            this.headlightBeam.intensity = (isDriven && isNight) ? 2.5 : 0;
        }

        if (isDriven) {
            if (controls.keys.forward) {
                this.speed = Math.min(this.speed + this.acceleration, this.maxSpeed);
            }
            if (controls.keys.backward) {
                this.speed = Math.max(this.speed - this.acceleration, -this.maxSpeed * 0.5);
            }
        }

        this.speed *= this.friction;
        if (Math.abs(this.speed) < 0.005) this.speed = 0;

        this.wheels.forEach(w => {
            w.rotation.x += this.speed * 0.8;
        });

        if (Math.abs(this.speed) > 0.01 && isDriven) {
            const reverseFactor = this.speed > 0 ? 1 : -1;
            if (controls.keys.left) {
                this.mesh.rotation.y += this.turnSpeed * reverseFactor;
            }
            if (controls.keys.right) {
                this.mesh.rotation.y -= this.turnSpeed * reverseFactor;
            }
        }

        if (this.speed !== 0) {
            const direction = new THREE.Vector3(0, 0, 1).applyQuaternion(this.mesh.quaternion);
            const nextPos = this.mesh.position.clone().addScaledVector(direction, this.speed);

            if (!this.checkCollision(nextPos, colliders)) {
                this.mesh.position.x = nextPos.x;
                this.mesh.position.z = nextPos.z;
            } else {
                this.speed = 0;
            }
        }

        let groundHeight = 0;
        for (const r of ramps) {
            if (this.mesh.position.x >= r.minX && this.mesh.position.x <= r.maxX &&
                this.mesh.position.z >= r.minZ && this.mesh.position.z <= r.maxZ) {
                const progress = (this.mesh.position.z - r.minZ) / (r.maxZ - r.minZ);
                groundHeight = Math.max(0, progress * r.height);
                if (this.speed > 0.4) {
                    this.verticalVelocity = this.speed * 0.45;
                }
            }
        }

        if (this.mesh.position.y > groundHeight || this.verticalVelocity > 0) {
            this.mesh.position.y += this.verticalVelocity;
            this.verticalVelocity -= 0.025;
        }

        if (this.mesh.position.y <= groundHeight) {
            this.mesh.position.y = groundHeight;
            this.verticalVelocity = 0;
        }
    }
}

