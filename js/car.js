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
    checkCollision(nextPos, colliders) {
        if (nextPos.y > 4) return false;

        _carCenter.set(nextPos.x, nextPos.y + 1, nextPos.z);
        _carBox.setFromCenterAndSize(_carCenter, _carSize);

        for (let i = 0; i < colliders.length; i++) {
            if (_carBox.intersectsBox(colliders[i])) {
                return true;
            }
        }
        return false;
    }

    update(controls, colliders = [], isDriven = false, ramps = [], isNight = false) {
        if (this.headLightMat) {
            this.headLightMat.emissiveIntensity = (isDriven && isNight) ? 2.0 : 0.4;
        }

        if (isDriven) {
            if (controls.analog && controls.analog.active) {
                const ay = controls.analog.y;
                if (ay < 0) this.speed = Math.min(this.speed + this.acceleration * (-ay), this.maxSpeed * (-ay));
                else if (ay > 0) this.speed = Math.max(this.speed - this.acceleration * ay, -this.maxSpeed * 0.5 * ay);
            } else {
                if (controls.keys.forward) {
                    this.speed = Math.min(this.speed + this.acceleration, this.maxSpeed);
                }
                if (controls.keys.backward) {
                    this.speed = Math.max(this.speed - this.acceleration, -this.maxSpeed * 0.5);
                }
            }
        }

        this.speed *= this.friction;
        if (Math.abs(this.speed) < 0.005) this.speed = 0;

        if (this.speed !== 0) {
            for (let i = 0; i < this.wheels.length; i++) {
                this.wheels[i].rotation.x += this.speed * 0.8;
            }

            if (Math.abs(this.speed) > 0.01 && isDriven) {
                const reverseFactor = this.speed > 0 ? 1 : -1;
                if (controls.analog && controls.analog.active) {
                    this.mesh.rotation.y -= controls.analog.x * (this.turnSpeed * 0.72) * reverseFactor;
                } else {
                    if (controls.keys.left) {
                        this.mesh.rotation.y += this.turnSpeed * reverseFactor;
                    }
                    if (controls.keys.right) {
                        this.mesh.rotation.y -= this.turnSpeed * reverseFactor;
                    }
                }
            }

            _forwardVec.set(0, 0, 1).applyQuaternion(this.mesh.quaternion);
            _nextPos.copy(this.mesh.position).addScaledVector(_forwardVec, this.speed);

            if (!this.checkCollision(_nextPos, colliders)) {
                this.mesh.position.x = _nextPos.x;
                this.mesh.position.z = _nextPos.z;
            } else {
                this.speed = 0;
            }
        }

        let groundHeight = 0;
        for (let i = 0; i < ramps.length; i++) {
            const r = ramps[i];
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
