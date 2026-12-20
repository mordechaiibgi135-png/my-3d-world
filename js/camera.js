import * as THREE from 'three';

export class ThirdPersonCamera {
    constructor(camera, target) {
        this.camera = camera;
        this.target = target;
        this.currentPosition = new THREE.Vector3();
        this.currentLookat = new THREE.Vector3();
        this.offset = new THREE.Vector3(0, 3.5, -6);
    }

    setTarget(newTarget, mode = 'player') {
        this.target = newTarget;
        if (mode === 'plane') {
            this.offset.set(0, 6.5, -16);
        } else if (mode === 'car' || mode === 'boat') {
            this.offset.set(0, 5.5, -12);
        } else {
            this.offset.set(0, 3.5, -6);
        }
    }

    calculateIdealOffset() {
        const idealOffset = this.offset.clone();
        const yawQuaternion = new THREE.Quaternion().setFromAxisAngle(
            new THREE.Vector3(0, 1, 0),
            this.target.mesh.rotation.y
        );
        idealOffset.applyQuaternion(yawQuaternion);
        idealOffset.add(this.target.mesh.position);
        return idealOffset;
    }

    calculateIdealLookat() {
        const idealLookat = new THREE.Vector3(0, 1.5, 6);
        const yawQuaternion = new THREE.Quaternion().setFromAxisAngle(
            new THREE.Vector3(0, 1, 0),
            this.target.mesh.rotation.y
        );
        idealLookat.applyQuaternion(yawQuaternion);
        idealLookat.add(this.target.mesh.position);
        return idealLookat;
    }

    update() {
        const idealOffset = this.calculateIdealOffset();
        const idealLookat = this.calculateIdealLookat();

        this.currentPosition.lerp(idealOffset, 0.12);
        this.currentLookat.lerp(idealLookat, 0.12);

        this.camera.position.copy(this.currentPosition);
        this.camera.lookAt(this.currentLookat);
    }
}
