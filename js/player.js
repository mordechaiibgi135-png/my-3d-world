import * as THREE from 'three';
import { MapData } from './mapData.js';

const _playerBox = new THREE.Box3();
const _playerCenter = new THREE.Vector3();
const _playerSize = new THREE.Vector3(0.9, 2.4, 0.9);
const _moveDir = new THREE.Vector3();
const _nextPos = new THREE.Vector3();

export class Player {
    constructor(scene) {
        this.scene = scene;
        this.speed = 0.25;
        this.turnSpeed = 0.045;
        this.walkTime = 0;
        this.verticalVelocity = 0;
        this.isGrounded = true;
        
        this.mesh = this.createPlayerMesh();
        this.scene.add(this.mesh);
    }

    createPlayerMesh() {
        const group = new THREE.Group();

        const skinMat = new THREE.MeshLambertMaterial({ color: 0xf1c27d });
        const shirtMat = new THREE.MeshLambertMaterial({ color: 0x1e6091 });
        const pantsMat = new THREE.MeshLambertMaterial({ color: 0x2b2d42 });
        const hairMat = new THREE.MeshLambertMaterial({ color: 0x2c1e16 });
        const shoeMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.7, 6, 12), shirtMat);
        body.position.y = 1.35;
        group.add(body);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), skinMat);
        head.position.y = 2.25;
        group.add(head);

        const hair = new THREE.Mesh(
            new THREE.SphereGeometry(0.35, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
            hairMat
        );
        hair.position.set(0, 2.28, -0.03);
        hair.rotation.x = -0.15;
        group.add(hair);

        const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
        leftEye.position.set(-0.12, 2.27, 0.31);
        const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
        rightEye.position.set(0.12, 2.27, 0.31);
        group.add(leftEye, rightEye);

        this.leftArm = this.createLimb(0.12, 0.65, shirtMat, skinMat, -0.55, 1.82, false);
        this.rightArm = this.createLimb(0.12, 0.65, shirtMat, skinMat, 0.55, 1.82, false);
        this.leftLeg = this.createLimb(0.15, 0.65, pantsMat, shoeMat, -0.22, 0.9, true);
        this.rightLeg = this.createLimb(0.15, 0.65, pantsMat, shoeMat, 0.22, 0.9, true);

        group.add(this.leftArm, this.rightArm, this.leftLeg, this.rightLeg);
        return group;
    }

    createLimb(radius, length, mainMat, tipMat, x, y, isLeg) {
        const pivot = new THREE.Group();
        pivot.position.set(x, y, 0);

        const limb = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 8), mainMat);
        limb.position.y = -length / 2;
        pivot.add(limb);

        if (isLeg) {
            const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.48), tipMat);
            shoe.position.set(0, -length - 0.12, 0.08);
            pivot.add(shoe);
        } else {
            const hand = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.05, 8, 8), tipMat);
            hand.position.y = -length - 0.08;
            pivot.add(hand);
        }

        return pivot;
    }

    checkCollision(nextPos, colliders) {
        _playerCenter.set(nextPos.x, nextPos.y + 1.2, nextPos.z);
        _playerBox.setFromCenterAndSize(_playerCenter, _playerSize);

        for (let i = 0; i < colliders.length; i++) {
            if (_playerBox.intersectsBox(colliders[i])) {
                return true;
            }
        }
        return false;
    }
    // מחשב את עומק הים לפי המרחק מהחוף/היבשה (0 ביבשה -> עד 1.55 מ' בלב הים)
    getSeaDepthAt(x, z) {
        const gx = Math.floor(x / 75);
        const gz = Math.floor(z / 75);
        if (MapData.getRegionAt(gx, gz) !== 'sea') return 0;

        // בודק מרחק בקו ישר ובאלכסון אל משבצת היבשה הקרובה ביותר
        let minShoreDist = 45;
        const step = 3;
        for (let d = step; d <= 45; d += step) {
            if (
                MapData.getRegionAt(Math.floor((x + d) / 75), gz) !== 'sea' ||
                MapData.getRegionAt(Math.floor((x - d) / 75), gz) !== 'sea' ||
                MapData.getRegionAt(gx, Math.floor((z + d) / 75)) !== 'sea' ||
                MapData.getRegionAt(gx, Math.floor((z - d) / 75)) !== 'sea'
            ) {
                minShoreDist = d;
                break;
            }
        }

        // מעבר חלק והדרגתי: 0 עד 36 מטר מהחוף מעמיק מ-0.15 מ' עד 1.55 מ'
        const t = Math.min(1, Math.max(0.08, minShoreDist / 36));
        return t * 1.55;
    }

    update(controls, colliders = []) {
        if (controls.analog && controls.analog.active) {
            this.mesh.rotation.y -= controls.analog.x * (this.turnSpeed * 0.78);
        } else {
            if (controls.keys.left) this.mesh.rotation.y += this.turnSpeed;
            if (controls.keys.right) this.mesh.rotation.y -= this.turnSpeed;
        }

        const waterDepth = this.getSeaDepthAt(this.mesh.position.x, this.mesh.position.z);
        const isSwimming = waterDepth >= 1.15;
        const timeSec = performance.now() * 0.001;
        const waveBob = waterDepth > 0
            ? (Math.sin(this.mesh.position.x * 0.08 + timeSec * 1.8) * 0.12 + Math.cos(this.mesh.position.z * 0.07 + timeSec * 1.4) * 0.09)
            : 0;

        const targetFloorY = -waterDepth + waveBob;

        if (controls.keys.up && this.isGrounded && !isSwimming) {
            this.verticalVelocity = 0.34;
            this.isGrounded = false;
        }

        if (!this.isGrounded || this.mesh.position.y > targetFloorY + 0.05) {
            this.mesh.position.y += this.verticalVelocity;
            this.verticalVelocity -= 0.018;
            if (this.mesh.position.y <= targetFloorY) {
                this.mesh.position.y = targetFloorY;
                this.verticalVelocity = 0;
                this.isGrounded = true;
            }
        } else {
            // שקיעה / ציפה חלקה בהתאם לעומק המים ולגלים
            this.mesh.position.y += (targetFloorY - this.mesh.position.y) * 0.18;
            this.isGrounded = true;
        }

        let moveStep = 0;
        const speedFactor = isSwimming ? 0.68 : (waterDepth > 0.3 ? 0.82 : 1.0);
        if (controls.analog && controls.analog.active) {
            const ay = controls.analog.y;
            if (ay < 0) moveStep = -ay * this.speed * speedFactor;
            else if (ay > 0) moveStep = -ay * (this.speed * 0.6 * speedFactor);
        } else {
            if (controls.keys.forward) moveStep = this.speed * speedFactor;
            if (controls.keys.backward) moveStep = -this.speed * 0.6 * speedFactor;
        }

        if (Math.abs(moveStep) > 0.002) {
            _moveDir.set(0, 0, 1).applyQuaternion(this.mesh.quaternion);
            _nextPos.copy(this.mesh.position).addScaledVector(_moveDir, moveStep);

            if (!this.checkCollision(_nextPos, colliders)) {
                this.mesh.position.x = _nextPos.x;
                this.mesh.position.z = _nextPos.z;
            }
        }

        // אנימציית שחייה מלאה במים עמוקים לעומת הליכה ביבשה/מים רדודים
        if (isSwimming) {
            this.mesh.rotation.x += (1.12 - this.mesh.rotation.x) * 0.12;
            const swimSpeed = Math.abs(moveStep) > 0.002 ? 0.24 : 0.09;
            this.walkTime += swimSpeed;

            const stroke = Math.sin(this.walkTime);
            const kick = Math.sin(this.walkTime * 2.0) * 0.45;
            this.leftArm.rotation.x = -Math.PI * 0.75 + stroke * 0.75;
            this.rightArm.rotation.x = -Math.PI * 0.75 - stroke * 0.75;
            this.leftArm.rotation.z = -0.35;
            this.rightArm.rotation.z = 0.35;
            this.leftLeg.rotation.x = kick;
            this.rightLeg.rotation.x = -kick;
        } else {
            this.mesh.rotation.x += (0 - this.mesh.rotation.x) * 0.18;
            this.leftArm.rotation.z *= 0.8;
            this.rightArm.rotation.z *= 0.8;

            if (Math.abs(moveStep) > 0.002 && this.isGrounded) {
                this.walkTime += 0.18 * (Math.abs(moveStep) / this.speed);
                const angle = Math.sin(this.walkTime) * 0.65;
                this.leftLeg.rotation.x = angle;
                this.rightLeg.rotation.x = -angle;
                this.leftArm.rotation.x = -angle * 0.8;
                this.rightArm.rotation.x = angle * 0.8;
            } else if (this.isGrounded) {
                this.leftLeg.rotation.x *= 0.8;
                this.rightLeg.rotation.x *= 0.8;
                this.leftArm.rotation.x *= 0.8;
                this.rightArm.rotation.x *= 0.8;
            }
        }
    }
}
