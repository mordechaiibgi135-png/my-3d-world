import * as THREE from 'three';
import { TextureGenerator } from './textures.js';
import { buildGridCell } from './regions/chunkGrid.js';
import { updateAmusementAnimations } from './regions/amusementZone.js';

const _defaultPos = new THREE.Vector3();

export class World {
    constructor(scene, isMobile = false) {
        this.scene = scene;
        this.isMobile = isMobile;
        this.colliders = [];
        this.ramps = [];
        this.clouds = [];

        this.chunkSize = 150;
        this.activeChunks = new Map();
        this.chunkQueue = [];
        this.lastChunkKey = '';
        this.timer = 0;
        this.trafficPhase = 'green';
        this.lastTrafficPhase = '';
        this.lastIsNight = null;

        this.waterTex = this.createRealisticSeaTexture();
        this.waterBumpTex = this.waterTex.clone();
        this.waterBumpTex.repeat.set(11, 11);
        this.waterBumpTex.needsUpdate = true;

        this.waterMat = new THREE.MeshPhongMaterial({
            map: this.waterTex,
            bumpMap: this.waterBumpTex,
            bumpScale: 0.65,
            color: 0xffffff,
            specular: 0xf0f9ff,
            shininess: 85,
            transparent: true,
            opacity: 0.86
        });
        this.waterMat.userData.shared = true;

        this.setupEnvironment();
        this.setupLights();
        this.setupClouds();
        this.updateChunks(new THREE.Vector3(0, 0, 75), false, 'player');
        this.processChunkQueue(1, 16);
    }

    createRealisticSeaTexture() {
        const size = 512;
        const c = document.createElement('canvas');
        c.width = size; c.height = size;
        const ctx = c.getContext('2d');

        // 1. בסיס כחול-אוקיינוס עשיר (נראה טבעי ועמוק גם מטיסה גבוהה)
        ctx.fillStyle = '#11698e';
        ctx.fillRect(0, 0, size, size);

        // 2. זרמי עומק כהים ובהירים לניגודיות ברורה מלמעלה
        for (let i = 0; i < 32; i++) {
            const px = (i * 137 + 31) % size;
            const py = (i * 223 + 53) % size;
            const rad = 52 + (i % 4) * 26;
            const grad = ctx.createRadialGradient(px, py, 6, px, py, rad);
            grad.addColorStop(0, i % 2 === 0 ? 'rgba(7, 45, 72, 0.48)' : 'rgba(42, 157, 196, 0.36)');
            grad.addColorStop(1, 'rgba(17, 105, 142, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, rad, 0, Math.PI * 2);
            ctx.fill();
        }

        // 3. רשת אדוות גלים (Caustics) + ראשי קצף עדינים שרואים מצוין גם מטיסה
        for (let y = 0; y < size; y += 6) {
            for (let x = 0; x < size; x += 10) {
                const w1 = Math.sin(x * 0.045 + y * 0.075);
                const w2 = Math.cos(y * 0.055 - x * 0.035);
                const wave = w1 * w2;

                if (wave > 0.52) {
                    // קצף גלים לבן-תכלכל רך על פסגות הגלים
                    ctx.fillStyle = `rgba(240, 249, 255, ${(wave - 0.52) * 0.95})`;
                    ctx.fillRect(x, y, 14, 3.2);
                } else if (wave > 0.22) {
                    // אדוות אור טורקיז
                    ctx.fillStyle = `rgba(125, 211, 252, ${(wave - 0.22) * 0.45})`;
                    ctx.fillRect(x, y, 16, 2.5);
                } else if (wave < -0.35) {
                    // שקעי גלים כהים לעומק תלת-ממדי
                    ctx.fillStyle = `rgba(6, 36, 58, ${(-wave - 0.35) * 0.55})`;
                    ctx.fillRect(x, y + 2, 18, 3.5);
                }
            }
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(8, 8);
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        return tex;
    }

    disposeGroup(group) {
        group.traverse((obj) => {
            if (obj.geometry && !obj.geometry.userData?.shared) {
                obj.geometry.dispose();
            }
            if (obj.material) {
                if (Array.isArray(obj.material)) {
                    for (let i = 0; i < obj.material.length; i++) {
                        if (!obj.material[i].userData?.shared) obj.material[i].dispose();
                    }
                } else if (!obj.material.userData?.shared) {
                    obj.material.dispose();
                }
            }
        });
    }

    rebuildAllChunks() {
        for (const chunk of this.activeChunks.values()) {
            this.scene.remove(chunk.group);
            this.disposeGroup(chunk.group);
        }
        this.activeChunks.clear();
        this.chunkQueue = [];
        this.lastChunkKey = '';
        this.lastTrafficPhase = '';
        this.lastIsNight = null;
    }

    setupEnvironment() {
        this.scene.background = new THREE.Color(0x87CEEB);
        this.scene.fog = new THREE.FogExp2(0x87CEEB, this.isMobile ? 0.0115 : 0.0085);
    }

    setupLights() {
        this.scene.add(new THREE.HemisphereLight(0xdbeeff, 0x3b5335, 0.95));
        const dirLight = new THREE.DirectionalLight(0xfff5e4, 1.05);
        dirLight.position.set(200, 350, 150);
        dirLight.castShadow = false;
        this.scene.add(dirLight);
    }

    setupClouds() {
        const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
        const geo = new THREE.DodecahedronGeometry(16);
        [[0, 140, 0], [-400, 160, 600], [600, 180, 700]].forEach(([x, y, z]) => {
            const c = new THREE.Mesh(geo, mat);
            c.position.set(x, y, z);
            c.matrixAutoUpdate = false;
            c.updateMatrix();
            this.scene.add(c);
            this.clouds.push(c);
        });
    }

    processChunkQueue(maxPerFrame = 2, timeBudgetMs = 4) {
        let built = 0;
        let rebuildColliders = false;
        const startTime = performance.now();

        while (this.chunkQueue.length > 0 && built < maxPerFrame) {
            if (built > 0 && (performance.now() - startTime) >= timeBudgetMs) break;
            const { cx, cz, cKey } = this.chunkQueue.shift();
            if (this.activeChunks.has(cKey)) continue;

            const group = new THREE.Group();
            const chunkColliders = [];
            const data = buildGridCell(group, chunkColliders, cx, cz, this.chunkSize, this.waterMat);
            this.scene.add(group);
            this.activeChunks.set(cKey, { group, chunkColliders, ...data });
            built++;
            rebuildColliders = true;
        }

        if (rebuildColliders) {
            this.colliders = [];
            for (const chunk of this.activeChunks.values()) {
                this.colliders.push(...chunk.chunkColliders);
            }
            this.lastTrafficPhase = '';
            this.lastIsNight = null;
        }
    }

    updateChunks(playerPos, isNight, controlMode) {
        const radius = this.isMobile
            ? (controlMode === 'plane' ? 2 : 1)
            : (controlMode === 'plane' ? 3 : 2);

        if (this.scene.fog) {
            if (this.isMobile) {
                this.scene.fog.density = controlMode === 'plane' ? 0.0085 : 0.0115;
            } else {
                this.scene.fog.density = controlMode === 'plane' ? 0.0062 : 0.0085;
            }
        }

        const pCx = Math.round(playerPos.x / this.chunkSize);
        const pCz = Math.round(playerPos.z / this.chunkSize);
        const key = `${pCx},${pCz},${radius}`;

        if (key !== this.lastChunkKey) {
            this.lastChunkKey = key;
            const needed = new Set();
            const newTasks = [];

            for (let dx = -radius; dx <= radius; dx++) {
                for (let dz = -radius; dz <= radius; dz++) {
                    const cx = pCx + dx;
                    const cz = pCz + dz;
                    if (Math.abs(cx) > 11 || Math.abs(cz) > 11) continue;

                    const cKey = `${cx},${cz}`;
                    needed.add(cKey);

                    if (!this.activeChunks.has(cKey)) {
                        newTasks.push({ cx, cz, cKey, dist: Math.hypot(dx, dz) });
                    }
                }
            }

            newTasks.sort((a, b) => a.dist - b.dist);
            this.chunkQueue = newTasks;

            let removedAny = false;
            for (const [cKey, chunk] of this.activeChunks.entries()) {
                if (!needed.has(cKey)) {
                    this.scene.remove(chunk.group);
                    this.disposeGroup(chunk.group);
                    this.activeChunks.delete(cKey);
                    removedAny = true;
                }
            }

            if (removedAny) {
                this.colliders = [];
                for (const chunk of this.activeChunks.values()) {
                    this.colliders.push(...chunk.chunkColliders);
                }
            }
        }

        this.processChunkQueue(this.isMobile ? 1 : 2, 4);

        this.timer = (this.timer + 1) % 600;
        this.trafficPhase = this.timer < 250 ? 'green' : (this.timer < 300 ? 'yellow' : 'red');
        const phase = this.trafficPhase;

        if (isNight !== this.lastIsNight) {
            this.lastIsNight = isNight;
            for (const chunk of this.activeChunks.values()) {
                chunk.lamps.forEach(bulbMat => { bulbMat.emissiveIntensity = isNight ? 1.8 : 0; });
            }
        }

        if (phase !== this.lastTrafficPhase) {
            this.lastTrafficPhase = phase;
            for (const chunk of this.activeChunks.values()) {
                chunk.trafficLights.forEach(tl => {
                    const active = tl.isEW ? (phase === 'green' ? 'red' : (phase === 'red' ? 'green' : 'yellow')) : phase;
                    tl.redMat.color.setHex(active === 'red' ? 0xff2222 : 0x330000);
                    tl.yellowMat.color.setHex(active === 'yellow' ? 0xffcc00 : 0x332200);
                    tl.greenMat.color.setHex(active === 'green' ? 0x2ecc71 : 0x003300);
                });
            }
        }

        const timeSec = performance.now() * 0.001;
        for (const chunk of this.activeChunks.values()) {
            if (chunk.animations && chunk.animations.length > 0) {
                updateAmusementAnimations(chunk.animations, timeSec);
            }
        }
    }

    update(playerPos = _defaultPos, isNight = false, controlMode = 'player') {
        this.updateChunks(playerPos, isNight, controlMode);
        if (this.waterTex) {
            const t = performance.now() * 0.00045;
            this.waterTex.offset.y -= 0.0016;
            this.waterTex.offset.x += 0.0007;
            if (this.waterBumpTex) {
                this.waterBumpTex.offset.y += 0.0011;
                this.waterBumpTex.offset.x = Math.sin(t) * 0.12;
            }
        }
        if (this.waterMat) {
            this.waterMat.color.setHex(isNight ? 0x476b85 : 0xffffff);
            this.waterMat.specular.setHex(isNight ? 0x38bdf8 : 0xf0f9ff);
        }
        for (let i = 0; i < this.clouds.length; i++) {
            const c = this.clouds[i];
            c.position.x += 0.05;
            if (c.position.x > 1600) c.position.x = -1600;
            c.updateMatrix();
        }
    }
}
