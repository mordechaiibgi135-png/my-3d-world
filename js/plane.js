import * as THREE from 'three';

const _yAxis = new THREE.Vector3(0, 1, 0);
const _forwardDir = new THREE.Vector3();

export class Plane {
    constructor(scene, x, z) {
        this.scene = scene;
        this.speed = 0;
        this.maxSpeed = 1.2;
        this.acceleration = 0.04;
        this.friction = 0.92;
        this.turnSpeed = 0.045;
        this.verticalSpeed = 0;

        this.mesh = this.createPlaneMesh();
        this.mesh.position.set(x, 0, z);
        this.scene.add(this.mesh);
    }

    createPlaneMesh() {
        const group = new THREE.Group();

        const bodyMat = new THREE.MeshLambertMaterial({ color: 0xf8f9f9 });
        const stripeMat = new THREE.MeshLambertMaterial({ color: 0x1f618d });
        const glassMat = new THREE.MeshLambertMaterial({ color: 0x1c2833 });
        const propMat = new THREE.MeshLambertMaterial({ color: 0x222222 });

        const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.55, 6.8, 12), bodyMat);
        fuselage.rotation.x = Math.PI / 2;
        fuselage.position.y = 1.45;
        group.add(fuselage);

        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.4, 12), stripeMat);
        nose.rotation.x = Math.PI / 2;
        nose.position.set(0, 1.45, 4.1);
        group.add(nose);

        const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.78, 12, 10), glassMat);
        cockpit.scale.set(0.95, 0.85, 1.9);
        cockpit.position.set(0, 1.95, 0.9);
        group.add(cockpit);

        const mainWings = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.18, 2.0), bodyMat);
        mainWings.position.set(0, 1.5, 0.6);
        group.add(mainWings);

        const wingStripe = new THREE.Mesh(new THREE.BoxGeometry(11.55, 0.2, 0.45), stripeMat);
        wingStripe.position.set(0, 1.5, 0.2);
        group.add(wingStripe);

        const leftNav = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
        leftNav.position.set(-5.8, 1.5, 0.6);
        const rightNav = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: 0x00ff00 }));
        rightNav.position.set(5.8, 1.5, 0.6);
        group.add(leftNav, rightNav);

        const tailWing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.1), stripeMat);
        tailWing.position.set(0, 1.55, -2.9);
        group.add(tailWing);

        const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.7, 1.3), stripeMat);
        tailFin.position.set(0, 2.25, -2.8);
        group.add(tailFin);

        this.propeller = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.08), propMat);
        this.propeller.position.set(0, 1.45, 4.82);
        group.add(this.propeller);

        const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.26, 10);
        wheelGeo.rotateZ(Math.PI / 2);
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x181818 });
        const strutMat = new THREE.MeshLambertMaterial({ color: 0x7f8c8d });

        [[-1.0, 0.32, 1.3], [1.0, 0.32, 1.3], [0, 0.32, -2.4]].forEach(([wx, wy, wz]) => {
            const w = new THREE.Mesh(wheelGeo, wheelMat);
            w.position.set(wx, wy, wz);
            const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), strutMat);
            strut.position.set(wx, wy + 0.45, wz);
            group.add(w, strut);
        });

        return group;
    }

    update(controls, isFlown = false) {
        if (this.propeller) {
            this.propeller.rotation.z += isFlown ? 0.55 + Math.abs(this.speed) : 0.06;
        }

        if (isFlown) {
            if (controls.analog && controls.analog.active) {
                const ay = controls.analog.y;
                if (ay < 0) this.speed = Math.min(this.speed + this.acceleration * (-ay), this.maxSpeed * (-ay));
                else if (ay > 0) this.speed = Math.max(this.speed - this.acceleration * ay, -this.maxSpeed * 0.5 * ay);

                const ax = controls.analog.x;
                this.mesh.rotation.y -= ax * (this.turnSpeed * 0.72);
                this.mesh.rotation.z = THREE.MathUtils.lerp(this.mesh.rotation.z, ax * 0.28, 0.12);
            } else {
                if (controls.keys.forward) {
                    this.speed = Math.min(this.speed + this.acceleration, this.maxSpeed);
                }
                if (controls.keys.backward) {
                    this.speed = Math.max(this.speed - this.acceleration, -this.maxSpeed * 0.5);
                }

                if (controls.keys.left) {
                    this.mesh.rotation.y += this.turnSpeed;
                    this.mesh.rotation.z = THREE.MathUtils.lerp(this.mesh.rotation.z, -0.25, 0.15);
                } else if (controls.keys.right) {
                    this.mesh.rotation.y -= this.turnSpeed;
                    this.mesh.rotation.z = THREE.MathUtils.lerp(this.mesh.rotation.z, 0.25, 0.15);
                } else {
                    this.mesh.rotation.z = THREE.MathUtils.lerp(this.mesh.rotation.z, 0, 0.15);
                }
            }

            if (controls.keys.up) {
                this.verticalSpeed = 0.45;
                this.mesh.rotation.x = THREE.MathUtils.lerp(this.mesh.rotation.x, -0.18, 0.15);
            } else if (controls.keys.down && this.mesh.position.y > 0) {
                this.verticalSpeed = -0.45;
                this.mesh.rotation.x = THREE.MathUtils.lerp(this.mesh.rotation.x, 0.18, 0.15);
            } else {
                this.verticalSpeed = 0;
                this.mesh.rotation.x = THREE.MathUtils.lerp(this.mesh.rotation.x, 0, 0.15);
            }
        } else {
            this.verticalSpeed = this.mesh.position.y > 0 ? -0.3 : 0;
            this.mesh.rotation.z = 0;
            this.mesh.rotation.x = 0;
        }

        this.speed *= this.friction;
        if (Math.abs(this.speed) < 0.005) this.speed = 0;

        if (this.speed !== 0) {
            _forwardDir.set(0, 0, 1).applyAxisAngle(_yAxis, this.mesh.rotation.y);
            this.mesh.position.addScaledVector(_forwardDir, this.speed);
        }

        this.mesh.position.y += this.verticalSpeed;

        if (this.mesh.position.y < 0) {
            this.mesh.position.y = 0;
            this.verticalSpeed = 0;
            this.mesh.rotation.x = 0;
        }
    }
}
