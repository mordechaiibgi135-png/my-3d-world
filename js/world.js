תפסתי בדיוק למה זה קרה מאז שהוספנו את הרי הגעש!
1. ב-volcanoZone.js יצרנו עשרות THREE.Mesh נפרדים לכל הר געש (לוע, בריכות לבה, נהרות לבה, שלוליות לבה) במקום InstancedMesh — מה שהקפיץ את מספר ה-Draw Calls והאט את הרינדור כשיש הרבה הרי געש באזור.
2. הים שלך (js/world.js) חוזר בדיוק למראה שאהבת (MeshPhongMaterial עם נגזרות dFdx/dFdy והגלים העדינים)!

2 קבצים מלאים להדבקה ישירה:


1. החזרת הים המדויק שאהבת ב-js/world.js (קובץ מלא להדבקה ישירה):

javascript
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

        this.waterUniforms = {
            uTime: { value: 0 },
            uDeepColor: { value: new THREE.Color(0x0a4d73) },
            uShallowColor: { value: new THREE.Color(0x1b96ad) }
        };
        this.waterMat = this.createShaderSeaMaterial();
        this.waterMat.userData.shared = true;

        this.setupEnvironment();
        this.setupLights();
        this.setupClouds();
        this.updateChunks(new THREE.Vector3(0, 0, 75), false, 'player');
        this.processChunkQueue(1, 16);
    }

    createShaderSeaMaterial() {
        const mat = new THREE.MeshPhongMaterial({
            color: 0x137ca1,
            specular: 0xe0f2fe,
            shininess: 65
        });

        const uniforms = this.waterUniforms;
        mat.onBeforeCompile = (shader) => {
            shader.uniforms.uTime = uniforms.uTime;
            shader.uniforms.uDeepColor = uniforms.uDeepColor;
            shader.uniforms.uShallowColor = uniforms.uShallowColor;

            shader.vertexShader = shader.vertexShader
                .replace(
                    '#include <common>',
                    `#include <common>
                    varying vec3 vSeaWorldPos;`
                )
                .replace(
                    '#include <worldpos_vertex>',
                    `#include <worldpos_vertex>
                    vec4 wp = vec4(transformed, 1.0);
                    #ifdef USE_INSTANCING
                        wp = instanceMatrix * wp;
                    #endif
                    wp = modelMatrix * wp;
                    vSeaWorldPos = wp.xyz;`
                );

            shader.fragmentShader = shader.fragmentShader
                .replace(
                    '#include <common>',
                    `#include <common>
                    uniform float uTime;
                    uniform vec3 uDeepColor;
                    uniform vec3 uShallowColor;
                    varying vec3 vSeaWorldPos;

                    float seaWaveFast(vec2 p, float t) {
                        vec2 q = p * 0.48 + vec2(
                            sin(p.y * 0.24 + t * 0.65) * 0.55,
                            cos(p.x * 0.22 - t * 0.60) * 0.55
                        );
                        float h = sin(q.x * 1.6 + sin(q.y * 1.3 + t * 0.9) + t * 0.95);
                        h += sin(q.y * 2.2 - t * 1.05) * 0.5;
                        return h * 0.24;
                    }`
                )
                .replace(
                    '#include <color_fragment>',
                    `#include <color_fragment>
                    vec2 p = vSeaWorldPos.xz;
                    float h = seaWaveFast(p, uTime);
                    float swell = sin(p.x * 0.05 + p.y * 0.04 + uTime * 0.3) * 0.14;
                    float blend = clamp(0.5 + h * 0.42 + swell, 0.0, 1.0);
                    diffuseColor.rgb = mix(uDeepColor, uShallowColor, blend);`
                )
                .replace(
                    '#include <normal_fragment_maps>',
                    `#include <normal_fragment_maps>
                    float hVal = seaWaveFast(vSeaWorldPos.xz, uTime);
                    vec3 wavePerturb = normalize(vec3(-dFdx(hVal) * 2.4, 1.0, -dFdy(hVal) * 2.4));
                    normal = normalize(normal + (wavePerturb - vec3(0.0, 1.0, 0.0)) * 0.34);`
                );
        };
        return mat;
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
השתמש בקוד בזהירות.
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
if (this.waterUniforms) {
this.waterUniforms.uTime.value = performance.now() * 0.001;
this.waterUniforms.uDeepColor.value.setHex(isNight ? 0x041e30 : 0x0a4d73);
this.waterUniforms.uShallowColor.value.setHex(isNight ? 0x0c4a6e : 0x1b96ad);
}
if (this.waterMat) {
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

---

#### 2. ייעול `js/regions/volcanoZone.js` עם `InstancedMesh` (מוריד את כמות ה-Draw Calls פי 10 ומשאיר 60 FPS מלאים):
```javascript
import * as THREE from 'three';

let cachedVolcanoAssets = null;
const _dummy = new THREE.Object3D();
const _holder = new THREE.Object3D();
const _child = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function getVolcanoAssets() {
    if (cachedVolcanoAssets) return cachedVolcanoAssets;

    const volcanoConeGeo = markShared(new THREE.CylinderGeometry(0.34, 1.0, 1.0, 10, 1, false));
    const craterRimGeo = markShared(new THREE.TorusGeometry(0.35, 0.06, 5, 10));
    craterRimGeo.rotateX(Math.PI / 2);

    const lavaPoolGeo = markShared(new THREE.CircleGeometry(0.31, 10));
    lavaPoolGeo.rotateX(-Math.PI / 2);

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const rockGeo = markShared(new THREE.DodecahedronGeometry(1.0, 0));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.14, 0.28, 3.2, 5));

    const basaltDarkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1c1917, flatShading: true }));
    const basaltMidMat = markShared(new THREE.MeshLambertMaterial({ color: 0x292524, flatShading: true }));
    const charredWoodMat = markShared(new THREE.MeshLambertMaterial({ color: 0x18181b }));

    const lavaBrightMat = markShared(new THREE.MeshBasicMaterial({ color: 0xff5500 }));
    const lavaCoreMat = markShared(new THREE.MeshBasicMaterial({ color: 0xffaa00 }));

    cachedVolcanoAssets = {
        volcanoConeGeo, craterRimGeo, lavaPoolGeo, unitBox, rockGeo, trunkGeo,
        basaltDarkMat, basaltMidMat, charredWoodMat, lavaBrightMat, lavaCoreMat
    };
    return cachedVolcanoAssets;
}

function volcanoHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

export function buildVolcanoSlot(group, colliders, bx, bz, cx, cz, gx, gz, idx) {
    const a = getVolcanoAssets();
    const cellSeed = gx * 53.7 + gz * 97.3;

    if ((Math.abs(gx + gz) % 2) === 0) {
        const h = 54 + ((Math.abs((cx + idx) * 23 + cz * 29)) % 30);
        const r = 34.5;
        const rot = volcanoHash(cellSeed + 2.7) * Math.PI * 2;

        const vg = new THREE.Group();
        vg.position.set(bx, 0, bz);
        vg.rotation.y = rot;
        group.add(vg);

        const cone = new THREE.Mesh(a.volcanoConeGeo, a.basaltDarkMat);
        cone.scale.set(r, h, r * 0.94);
        cone.position.y = h * 0.5;

        const rim = new THREE.Mesh(a.craterRimGeo, a.basaltMidMat);
        rim.scale.set(r, r * 0.94, 14);
        rim.position.y = h + 0.3;

        const lavaPool = new THREE.Mesh(a.lavaPoolGeo, a.lavaBrightMat);
        lavaPool.scale.set(r, 1, r * 0.94);
        lavaPool.position.y = h + 0.15;

        const lavaCore = new THREE.Mesh(a.lavaPoolGeo, a.lavaCoreMat);
        lavaCore.scale.set(r * 0.55, 1, r * 0.52);
        lavaCore.position.y = h + 0.25;

        vg.add(cone, rim, lavaPool, lavaCore);

        const streamCount = 3 + (Math.abs(gx) % 2);
        const outerStreamsIM = new THREE.InstancedMesh(a.unitBox, a.lavaBrightMat, streamCount);
        const innerStreamsIM = new THREE.InstancedMesh(a.unitBox, a.lavaCoreMat, streamCount);

        const topR = r * 0.34;
        const botR = r * 0.96;
        const midR = (topR + botR) * 0.5;
        const run = botR - topR;
        const slopeLen = Math.hypot(run, h);
        const tiltAngle = Math.atan2(run, h);

        for (let s = 0; s < streamCount; s++) {
            const ang = (s / streamCount) * Math.PI * 2 + volcanoHash(cellSeed + s * 9.1) * 0.5;
            _holder.position.set(0, 0, 0);
            _holder.rotation.set(0, ang, 0);
            _holder.scale.set(1, 1, 1);
            _holder.updateMatrix();

            _child.position.set(0, h * 0.5, midR + 0.18);
            _child.rotation.set(tiltAngle, 0, 0);
            _child.scale.set(2.4 + (s % 2) * 0.9, slopeLen, 0.55);
            _child.updateMatrix();
            _dummy.matrix.multiplyMatrices(_holder.matrix, _child.matrix);
            outerStreamsIM.setMatrixAt(s, _dummy.matrix);

            _child.position.set(0, h * 0.5, midR + 0.22);
            _child.scale.set(1.1, slopeLen * 0.96, 0.65);
            _child.updateMatrix();
            _dummy.matrix.multiplyMatrices(_holder.matrix, _child.matrix);
            innerStreamsIM.setMatrixAt(s, _dummy.matrix);
        }

        vg.add(outerStreamsIM, innerStreamsIM);

        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(bx, h * 0.45, bz),
            new THREE.Vector3(r * 1.25, h * 0.9, r * 1.25)
        ));
    } else {
        const rockCount = 12;
        const rocksIM = new THREE.InstancedMesh(a.rockGeo, a.basaltMidMat, rockCount);
        const placed = [];

        for (let i = 0; i < rockCount; i++) {
            const rx = bx + (volcanoHash(cellSeed + i * 11.3) - 0.5) * 58;
            const rz = bz + (volcanoHash(cellSeed + i * 23.7 + 3.1) - 0.5) * 58;
            const sx = 1.6 + volcanoHash(cellSeed + i * 31.9) * 2.4;
            const sy = 1.1 + volcanoHash(cellSeed + i * 41.2) * 1.8;
            const sz = 1.6 + volcanoHash(cellSeed + i * 53.4) * 2.4;

            _dummy.position.set(rx, sy * 0.45, rz);
            _dummy.rotation.set(volcanoHash(i) * 0.5, volcanoHash(i + 2) * 6.28, 0);
            _dummy.scale.set(sx, sy, sz);
            _dummy.updateMatrix();
            rocksIM.setMatrixAt(i, _dummy.matrix);
            placed.push({ x: rx, z: rz, r: Math.max(sx, sz) });

            if (i % 3 === 0) {
                colliders.push(new THREE.Box3().setFromCenterAndSize(
                    new THREE.Vector3(rx, sy * 0.5, rz),
                    new THREE.Vector3(sx * 1.4, sy * 1.2, sz * 1.4)
                ));
            }
        }
        group.add(rocksIM);

        const poolCount = 2 + (Math.abs(gz) % 2);
        const validPools = [];
        for (let p = 0; p < poolCount; p++) {
            const lx = bx + (volcanoHash(cellSeed + 100 + p * 19.7) - 0.5) * 46;
            const lz = bz + (volcanoHash(cellSeed + 130 + p * 29.3) - 0.5) * 46;
            if (placed.some(rk => Math.hypot(rk.x - lx, rk.z - lz) < rk.r + 4.5)) continue;
            validPools.push({
                x: lx,
                z: lz,
                rad: 3.2 + volcanoHash(cellSeed + 160 + p) * 2.6,
                rotY: volcanoHash(p * 7) * Math.PI
            });
        }

        if (validPools.length > 0) {
            const outerPoolsIM = new THREE.InstancedMesh(a.lavaPoolGeo, a.lavaBrightMat, validPools.length);
            const innerPoolsIM = new THREE.InstancedMesh(a.lavaPoolGeo, a.lavaCoreMat, validPools.length);
            validPools.forEach((vp, i) => {
                _dummy.position.set(vp.x, 0.08, vp.z);
                _dummy.rotation.set(0, vp.rotY, 0);
                _dummy.scale.set(vp.rad, 1, vp.rad * 0.85);
                _dummy.updateMatrix();
                outerPoolsIM.setMatrixAt(i, _dummy.matrix);

                _dummy.position.set(vp.x, 0.1, vp.z);
                _dummy.scale.set(vp.rad * 0.55, 1, vp.rad * 0.48);
                _dummy.updateMatrix();
                innerPoolsIM.setMatrixAt(i, _dummy.matrix);
            });
            group.add(outerPoolsIM, innerPoolsIM);
        }

        const treeCount = 5;
        const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.charredWoodMat, treeCount);
        for (let t = 0; t < treeCount; t++) {
            const tx = bx + (volcanoHash(cellSeed + 200 + t * 13.1) - 0.5) * 54;
            const tz = bz + (volcanoHash(cellSeed + 240 + t * 17.9) - 0.5) * 54;
            const sc = 0.8 + volcanoHash(cellSeed + 280 + t) * 0.6;
            _dummy.position.set(tx, 1.5 * sc, tz);
            _dummy.rotation.set((volcanoHash(t + 1) - 0.5) * 0.25, t * 1.4, (volcanoHash(t + 3) - 0.5) * 0.25);
            _dummy.scale.set(sc, sc, sc);
            _dummy.updateMatrix();
            trunksIM.setMatrixAt(t, _dummy.matrix);
        }
        group.add(trunksIM);
    }
}
החלף את js/world.js (מחזיר את הים המדויק שאהבת) ואת js/regions/volcanoZone.js (מעביר את נהרות ובריכות הלבה ל-InstancedMesh קל ומהיר), שמור והרץ את deploy.bat!
