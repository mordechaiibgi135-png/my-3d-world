import * as THREE from 'three';
import { MapData } from './mapData.js';

const _forwardDir = new THREE.Vector3();
const _nextPos = new THREE.Vector3();

export class Boat {
    constructor(scene, x, z) {
        this.scene = scene;
        this.speed = 0;
        this.maxSpeed = 0.85;
        this.acceleration = 0.02;
        this.friction = 0.97;
        this.turnSpeed = 0.035;
        this.waveTime = 0;

        this.mesh = this.createBoatMesh();
        this.mesh.position.set(x, 0, z);
        this.scene.add(this.mesh);
    }

    createBoatMesh() {
        const group = new THREE.Group();

        const hullMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const stripeMat = new THREE.MeshLambertMaterial({ color: 0xc0392b });
        const deckMat = new THREE.MeshLambertMaterial({ color: 0x873600 });
        const glassMat = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });

        const hull = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.3, 8.5), hullMat);
        hull.position.y = 0.55;
        group.add(hull);

        const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.35, 8.6), stripeMat);
        stripe.position.y = 0.95;
        group.add(stripe);

        const deck = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.2, 7.6), deckMat);
        deck.position.y = 1.22;
        group.add(deck);

        const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.7, 0.2), glassMat);
        windshield.position.set(0, 1.6, 1.2);
        windshield.rotation.x = -0.35;
        group.add(windshield);

        return group;
    }

    update(controls, isDriven = false) {
        this.waveTime += 0.06;
        this.mesh.position.y = Math.sin(this.waveTime) * 0.12;
        let targetRoll = Math.cos(this.waveTime * 0.8) * 0.03;

        if (isDriven) {
            if (controls.analog && controls.analog.active) {
                const ay = controls.analog.y;
                if (ay < 0) this.speed = Math.min(this.speed + this.acceleration * (-ay), this.maxSpeed * (-ay));
                else if (ay > 0) this.speed = Math.max(this.speed - this.acceleration * ay, -this.maxSpeed * 0.4 * ay);
            } else {
                if (controls.keys.forward) {
                    this.speed = Math.min(this.speed + this.acceleration, this.maxSpeed);
                }
                if (controls.keys.backward) {
                    this.speed = Math.max(this.speed - this.acceleration, -this.maxSpeed * 0.4);
                }
            }
        }

        this.speed *= this.friction;
        if (Math.abs(this.speed) < 0.004) this.speed = 0;

        if (Math.abs(this.speed) > 0.01 && isDriven) {
            const reverseFactor = this.speed > 0 ? 1 : -1;
            if (controls.analog && controls.analog.active) {
                const ax = controls.analog.x;
                this.mesh.rotation.y -= ax * (this.turnSpeed * 0.75) * reverseFactor;
                targetRoll += ax * 0.08 * reverseFactor;
            } else {
                if (controls.keys.left) {
                    this.mesh.rotation.y += this.turnSpeed * reverseFactor;
                    targetRoll -= 0.08 * reverseFactor;
                }
                if (controls.keys.right) {
                    this.mesh.rotation.y -= this.turnSpeed * reverseFactor;
                    targetRoll += 0.08 * reverseFactor;
                }
            }
        }

        this.mesh.rotation.z = THREE.MathUtils.lerp(this.mesh.rotation.z, targetRoll, 0.1);

        if (this.speed !== 0) {
            _forwardDir.set(0, 0, 1).applyQuaternion(this.mesh.quaternion);
            _nextPos.copy(this.mesh.position).addScaledVector(_forwardDir, this.speed);

            const gx = Math.floor(_nextPos.x / 75);
            const gz = Math.floor(_nextPos.z / 75);
            const inBounds = gx >= -23 && gx <= 22 && gz >= -23 && gz <= 22;
            const reg = inBounds ? MapData.getRegionAt(gx, gz) : null;

            if (inBounds && (reg === 'sea' || reg === 'seaport')) {
                this.mesh.position.x = _nextPos.x;
                this.mesh.position.z = _nextPos.z;
            } else {
                this.speed = 0;
            }
        }
    }
}
