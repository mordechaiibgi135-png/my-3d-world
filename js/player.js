import * as THREE from 'three';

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

        const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 });
        const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1e6091, roughness: 0.7 });
        const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.8 });
        const hairMat = new THREE.MeshStandardMaterial({ color: 0x2c1e16, roughness: 0.9 });
        const shoeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
        const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111 });

        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.7, 8, 16), shirtMat);
        body.position.y = 1.35;
        body.castShadow = true;
        group.add(body);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 16), skinMat);
        head.position.y = 2.25;
        head.castShadow = true;
        group.add(head);

        const hair = new THREE.Mesh(
            new THREE.SphereGeometry(0.35, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
            hairMat
        );
        hair.position.set(0, 2.28, -0.03);
        hair.rotation.x = -0.15;
        group.add(hair);

        const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
        leftEye.position.set(-0.12, 2.27, 0.31);
        const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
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

        const limb = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 6, 12), mainMat);
        limb.position.y = -length / 2;
        limb.castShadow = true;
        pivot.add(limb);

        if (isLeg) {
            const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.48), tipMat);
            shoe.position.set(0, -length - 0.12, 0.08);
            shoe.castShadow = true;
            pivot.add(shoe);
        } else {
            const hand = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.05, 10, 10), tipMat);
            hand.position.y = -length - 0.08;
            pivot.add(hand);
        }

        return pivot;
    }

    checkCollision(nextPos, colliders) {
        const playerBox = new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(nextPos.x, nextPos.y + 1.2, nextPos.z),
            new THREE.Vector3(0.9, 2.4, 0.9)
        );

        for (const box of colliders) {
            if (playerBox.intersectsBox(box)) {
                return true;
            }
        }
        return false;
    }

    update(controls, colliders = []) {
        if (controls.keys.left) this.mesh.rotation.y += this.turnSpeed;
        if (controls.keys.right) this.mesh.rotation.y -= this.turnSpeed;

        // קפיצה (מקש רווח או כפתור ▲)
        if (controls.keys.up && this.isGrounded) {
            this.verticalVelocity = 0.34;
            this.isGrounded = false;
        }

        // כוח משיכה
        if (!this.isGrounded || this.mesh.position.y > 0) {
            this.mesh.position.y += this.verticalVelocity;
            this.verticalVelocity -= 0.018;
            if (this.mesh.position.y <= 0) {
                this.mesh.position.y = 0;
                this.verticalVelocity = 0;
                this.isGrounded = true;
            }
        }

        let moveStep = 0;
        if (controls.keys.forward) moveStep = this.speed;
        if (controls.keys.backward) moveStep = -this.speed * 0.6;

        if (moveStep !== 0) {
            const direction = new THREE.Vector3(0, 0, 1).applyQuaternion(this.mesh.quaternion);
            const nextPos = this.mesh.position.clone().addScaledVector(direction, moveStep);

            if (!this.checkCollision(nextPos, colliders)) {
                this.mesh.position.x = nextPos.x;
                this.mesh.position.z = nextPos.z;
            }

            if (this.isGrounded) {
                this.walkTime += 0.18;
                const angle = Math.sin(this.walkTime) * 0.65;
                this.leftLeg.rotation.x = angle;
                this.rightLeg.rotation.x = -angle;
                this.leftArm.rotation.x = -angle * 0.8;
                this.rightArm.rotation.x = angle * 0.8;
            }
        } else if (this.isGrounded) {
            this.leftLeg.rotation.x *= 0.8;
            this.rightLeg.rotation.x *= 0.8;
            this.leftArm.rotation.x *= 0.8;
            this.rightArm.rotation.x *= 0.8;
        }
    }
}
