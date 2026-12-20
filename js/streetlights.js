import * as THREE from 'three';

export class StreetLights {
    constructor(scene) {
        this.scene = scene;
        this.trafficLights = [];
        this.timer = 0;
        this.buildCityTrafficLights();
    }

    buildCityTrafficLights() {
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e272e, metalness: 0.6 });
        const boxMat = new THREE.MeshStandardMaterial({ color: 0x111111 });

        const intersections = [-150, 0, 150];
        intersections.forEach(ix => {
            intersections.forEach(iz => {
                const offset = (ix === 0 || iz === 0) ? 10.5 : 8.0;
                const corners = [
                    { x: ix - offset, z: iz + offset, rotY: 0, isEW: false },
                    { x: ix + offset, z: iz - offset, rotY: Math.PI, isEW: false },
                    { x: ix + offset, z: iz + offset, rotY: -Math.PI / 2, isEW: true },
                    { x: ix - offset, z: iz - offset, rotY: Math.PI / 2, isEW: true }
                ];

                corners.forEach(c => {
                    const group = new THREE.Group();
                    group.position.set(c.x, 0.05, c.z);
                    group.rotation.y = c.rotY;

                    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.5, 6), poleMat);
                    pole.position.y = 2.75;
                    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5, 0.45), boxMat);
                    housing.position.y = 5.2;

                    const redMat = new THREE.MeshBasicMaterial({ color: 0x330000 });
                    const yellowMat = new THREE.MeshBasicMaterial({ color: 0x332200 });
                    const greenMat = new THREE.MeshBasicMaterial({ color: 0x003300 });

                    const red = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), redMat);
                    red.position.set(0, 5.65, 0.22);
                    const yellow = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), yellowMat);
                    yellow.position.set(0, 5.2, 0.22);
                    const green = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), greenMat);
                    green.position.set(0, 4.75, 0.22);

                    group.add(pole, housing, red, yellow, green);
                    this.scene.add(group);
                    this.trafficLights.push({ redMat, yellowMat, greenMat, isEW: c.isEW });
                });
            });
        });
    }

    update() {
        this.timer = (this.timer + 1) % 600;
        const phase = this.timer < 250 ? 'green' : (this.timer < 300 ? 'yellow' : 'red');

        this.trafficLights.forEach(tl => {
            let active = phase;
            if (tl.isEW) {
                active = phase === 'green' ? 'red' : (phase === 'red' ? 'green' : 'yellow');
            }
            tl.redMat.color.setHex(active === 'red' ? 0xff2222 : 0x330000);
            tl.yellowMat.color.setHex(active === 'yellow' ? 0xffcc00 : 0x332200);
            tl.greenMat.color.setHex(active === 'green' ? 0x2ecc71 : 0x003300);
        });
    }
}
