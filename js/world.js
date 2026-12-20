import * as THREE from 'three';
import { TextureGenerator } from './textures.js';
import { buildGridCell } from './regions/chunkGrid.js';

export class World {
    constructor(scene) {
        this.scene = scene;
        this.colliders = [];
        this.ramps = [];
        this.clouds = [];

        this.chunkSize = 150;
        this.activeChunks = new Map();
        this.chunkQueue = [];
        this.lastChunkKey = '';
        this.timer = 0;
        this.trafficPhase = 'green';

        this.waterTex = TextureGenerator.createWaterNormalTexture();
        this.waterMat = new THREE.MeshStandardMaterial({ map: this.waterTex, color: 0x168aad, roughness: 0.2, metalness: 0.3 });

        this.setupEnvironment();
        this.setupLights();
        this.setupClouds();
        this.updateChunks(new THREE.Vector3(0, 0, 75), false, 'player');
        this.processChunkQueue(25);
    }

    rebuildAllChunks() {
        for (const chunk of this.activeChunks.values()) {
            this.scene.remove(chunk.group);
        }
        this.activeChunks.clear();
        this.chunkQueue = [];
        this.lastChunkKey = '';
    }

    setupEnvironment() {
        this.scene.background = new THREE.Color(0x87CEEB);
        this.scene.fog = new THREE.FogExp2(0x87CEEB, 0.0085);
    }

    setupLights() {
        this.scene.add(new THREE.HemisphereLight(0xdbeeff, 0x3b5335, 0.85));
        const dirLight = new THREE.DirectionalLight(0xfff5e4, 1.15);
        dirLight.position.set(200, 350, 150);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.set(1024, 1024);
        dirLight.shadow.camera.far = 800;
        const d = 220;
        Object.assign(dirLight.shadow.camera, { left: -d, right: d, top: d, bottom: -d });
        this.scene.add(dirLight);
    }

    setupClouds() {
        const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
        [[0, 140, 0], [-400, 160, 600], [600, 180, 700]].forEach(([x, y, z]) => {
            const c = new THREE.Mesh(new THREE.DodecahedronGeometry(16), mat);
            c.position.set(x, y, z);
            this.scene.add(c);
            this.clouds.push(c);
        });
    }
        processChunkQueue(maxPerFrame = 2) {
        let built = 0;
        let rebuildColliders = false;

        while (this.chunkQueue.length > 0 && built < maxPerFrame) {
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
        }
    }

    updateChunks(playerPos, isNight, controlMode) {
        const radius = controlMode === 'plane' ? 3 : 2;
        if (this.scene.fog) {
            this.scene.fog.density = controlMode === 'plane' ? 0.0062 : 0.0085;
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
                    // חלל ריק מחוץ לגבולות המפה (-11 עד 11)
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

            for (const [cKey, chunk] of this.activeChunks.entries()) {
                if (!needed.has(cKey)) {
                    this.scene.remove(chunk.group);
                    this.activeChunks.delete(cKey);
                }
            }
        }

        this.processChunkQueue(2);

        this.timer = (this.timer + 1) % 600;
        this.trafficPhase = this.timer < 250 ? 'green' : (this.timer < 300 ? 'yellow' : 'red');
        const phase = this.trafficPhase;

        for (const chunk of this.activeChunks.values()) {
            chunk.lamps.forEach(bulbMat => { bulbMat.emissiveIntensity = isNight ? 1.8 : 0; });
            chunk.trafficLights.forEach(tl => {
                const active = tl.isEW ? (phase === 'green' ? 'red' : (phase === 'red' ? 'green' : 'yellow')) : phase;
                tl.redMat.color.setHex(active === 'red' ? 0xff2222 : 0x330000);
                tl.yellowMat.color.setHex(active === 'yellow' ? 0xffcc00 : 0x332200);
                tl.greenMat.color.setHex(active === 'green' ? 0x2ecc71 : 0x003300);
            });
        }
    }

    update(playerPos = new THREE.Vector3(), isNight = false, controlMode = 'player') {
        this.updateChunks(playerPos, isNight, controlMode);
        if (this.waterTex) this.waterTex.offset.y -= 0.0015;
        this.clouds.forEach(c => { c.position.x += 0.05; if (c.position.x > 1600) c.position.x = -1600; });
    }
}

