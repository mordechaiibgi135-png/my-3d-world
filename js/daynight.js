import * as THREE from 'three';

const _skyColor = new THREE.Color();
const _duskColor = new THREE.Color(0x243b55);
const _sunsetColor = new THREE.Color(0xf39c12);
const _voidColor = new THREE.Color(0x000000);

export class DayNightCycle {
    constructor(scene) {
        this.scene = scene;
        this.time = 0.25;
        this.cycleSpeed = 0.00015;
        this.setupStars();
        this.findLights();
    }

    findLights() {
        this.hemiLight = this.scene.children.find(c => c.isHemisphereLight);
        this.dirLight = this.scene.children.find(c => c.isDirectionalLight);
    }

    setupStars() {
        const starGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(450 * 3);
        for (let i = 0; i < positions.length; i += 3) {
            positions[i] = (Math.random() - 0.5) * 1600;
            positions[i + 1] = 150 + Math.random() * 250;
            positions[i + 2] = (Math.random() - 0.5) * 1600;
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, transparent: true, opacity: 0 });
        this.starPoints = new THREE.Points(starGeo, this.starMat);
        this.starPoints.visible = false;
        this.scene.add(this.starPoints);
    }

    update(playerPos = null) {
        this.time = (this.time + this.cycleSpeed) % 1;
        const sunAngle = (this.time - 0.25) * Math.PI * 2;
        const sunHeight = Math.sin(sunAngle);

        if (this.dirLight) {
            this.dirLight.position.set(Math.cos(sunAngle) * 280, Math.max(40, sunHeight * 320), 140);
            this.dirLight.intensity = Math.max(0.45, sunHeight * 1.2);
        }
        if (this.hemiLight) {
            this.hemiLight.intensity = Math.max(0.55, (sunHeight + 1) * 0.45);
        }

        if (sunHeight > 0.2) {
            _skyColor.setHex(0x87CEEB);
        } else if (sunHeight > -0.2) {
            const t = (sunHeight + 0.2) / 0.4;
            _skyColor.lerpColors(_duskColor, _sunsetColor, t);
        } else {
            _skyColor.setHex(0x1e2f4d);
        }

        if (playerPos) {
            const maxDist = Math.max(Math.abs(playerPos.x), Math.abs(playerPos.z));
            if (maxDist > 1550) {
                const voidFactor = Math.min(1, (maxDist - 1550) / 175);
                _skyColor.lerp(_voidColor, voidFactor);
            }
        }

        this.scene.background.lerp(_skyColor, 0.08);
        if (this.scene.fog) this.scene.fog.color.copy(this.scene.background);

        const targetStar = sunHeight < 0 ? Math.min(0.85, Math.abs(sunHeight) * 1.2) : 0;
        this.starMat.opacity = THREE.MathUtils.lerp(this.starMat.opacity, targetStar, 0.05);
        this.starPoints.visible = this.starMat.opacity > 0.01;
    }
}
