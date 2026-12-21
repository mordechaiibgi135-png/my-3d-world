import * as THREE from 'three';

const _yAxis = new THREE.Vector3(0, 1, 0);
const _yawQuat = new THREE.Quaternion();
const _idealOffset = new THREE.Vector3();
const _idealLookat = new THREE.Vector3();

export class ThirdPersonCamera {
    constructor(camera, target) {
        this.camera = camera;
        this.target = target;
        this.currentPosition = new THREE.Vector3();
        this.currentLookat = new THREE.Vector3();
        this.offset = new THREE.Vector3(0, 3.5, -6);

        this.orbitYaw = 0;
        this.orbitPitch = 0;
        this.isDragging = false;
        this.setupTouchOrbit();
    }

    setupTouchOrbit() {
        const zone = document.getElementById('touch-camera-zone');
        if (!zone) return;

        let touchId = null;
        let lastX = 0;
        let lastY = 0;

        zone.addEventListener('touchstart', (e) => {
            if (touchId !== null) return;
            const t = e.changedTouches[0];
            touchId = t.identifier;
            lastX = t.clientX;
            lastY = t.clientY;
            this.isDragging = true;
        }, { passive: true });

        zone.addEventListener('touchmove', (e) => {
            if (touchId === null) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (t.identifier === touchId) {
                    const dx = t.clientX - lastX;
                    const dy = t.clientY - lastY;
                    lastX = t.clientX;
                    lastY = t.clientY;

                    this.orbitYaw -= dx * 0.0065;
                    this.orbitPitch = THREE.MathUtils.clamp(this.orbitPitch + dy * 0.04, -1.5, 6.0);
                }
            }
        }, { passive: true });

        const endTouch = (e) => {
            if (touchId === null) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === touchId) {
                    touchId = null;
                    this.isDragging = false;
                }
            }
        };

        zone.addEventListener('touchend', endTouch, { passive: true });
        zone.addEventListener('touchcancel', endTouch, { passive: true });
    }

    setTarget(newTarget, mode = 'player') {
        this.target = newTarget;
        this.orbitYaw = 0;
        this.orbitPitch = 0;
        if (mode === 'plane') {
            this.offset.set(0, 6.5, -16);
        } else if (mode === 'car' || mode === 'boat') {
            this.offset.set(0, 5.5, -12);
        } else {
            this.offset.set(0, 3.5, -6);
        }
    }

    update() {
        if (!this.isDragging) {
            this.orbitYaw *= 0.94;
            this.orbitPitch *= 0.94;
            if (Math.abs(this.orbitYaw) < 0.002) this.orbitYaw = 0;
            if (Math.abs(this.orbitPitch) < 0.002) this.orbitPitch = 0;
        }

        const totalYaw = this.target.mesh.rotation.y + this.orbitYaw;
        _yawQuat.setFromAxisAngle(_yAxis, totalYaw);

        _idealOffset.copy(this.offset);
        _idealOffset.y += this.orbitPitch;
        _idealOffset.applyQuaternion(_yawQuat).add(this.target.mesh.position);

        _idealLookat.set(0, 1.5, 6);
        _idealLookat.applyQuaternion(_yawQuat).add(this.target.mesh.position);
        this.currentPosition.lerp(_idealOffset, 0.085);
        this.currentLookat.lerp(_idealLookat, 0.095);

        this.camera.position.copy(this.currentPosition);
        this.camera.lookAt(this.currentLookat);
    }
}
