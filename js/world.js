מעולה — בוא נוסיף שפל וגאות אחידים, עדינים ומאוד קטנים על כל הים בבת אחת (דרך השיידר ב-js/world.js, בלי שום שינוי בעומס על ה-CPU ובלי לטפס על החוף והיבשה)!
איך זה יעבוד:
• כל פני הים ינועו יחד בעלייה וירידה אחידה, איטית ועדינה מאוד (uTide בטווח זעיר של ±0.014 מטר — בין y = 0.006 בשפל ל-y = 0.034 בגאות), כך שלעולם לא יעלו מעל קו החוף (y = 0.06), ויתנו תחושת נשימה ימית טבעית, אחידה וכמעט בלתי מורגשת לכל רחבי הים.

הנה הקובץ המלא js/world.js (מוכן להדבקה ישירה):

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
            uTide: { value: 0 },
            uDeepColor: { value: new THREE.Color(0x0a4d73) },
            uShallowColor: { value: new THREE.Color(0x1b96ad) },
            uFoamColor: { value: new THREE.Color(0xdff5ff) }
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
            shader.uniforms.uTide = uniforms.uTide;
            shader.uniforms.uDeepColor = uniforms.uDeepColor;
            shader.uniforms.uShallowColor = uniforms.uShallowColor;
            shader.uniforms.uFoamColor = uniforms.uFoamColor;

            shader.vertexShader = shader.vertexShader
                .replace(
                    '#include <common>',
                    `#include <common>
                    uniform float uTide;
                    varying vec3 vSeaWorldPos;`
                )
                .replace(
                    '#include <begin_vertex>',
                    `#include <begin_vertex>
                    transformed.y += uTide;`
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
                    uniform vec3 uFoamColor;
                    varying vec3 vSeaWorldPos;

                    float seaWaveHeight(vec2 p, float t) {
                        vec2 q = p * 0.48;
                        q += vec2(
                            sin(p.y * 0.24 + t * 0.65) * 0.55 + cos(p.x * 0.16 - t * 0.5) * 0.35,
                            cos(p.x * 0.22 - t * 0.6) * 0.55 + sin(p.y * 0.18 + t * 0.55) * 0.35
                        );

                        float h = sin(q.x * 1.6 + sin(q.y * 1.3 + t * 0.9) + t * 0.95);
                        h += sin(q.y * 2.2 + cos(q.x * 1.8 - t * 1.1) - t * 1.05) * 0.5;
                        h += sin((q.x * 3.4 + q.y * 2.5) + t * 1.4) * 0.25;
                        return h * 0.22;
                    }`
                )
                .replace(
                    '#include <color_fragment>',
                    `#include <color_fragment>
                    vec2 p = vSeaWorldPos.xz;
                    float h = seaWaveHeight(p, uTime);
                    float swell = sin(p.x * 0.05 + sin(p.y * 0.04 + uTime * 0.25) * 0.8 + uTime * 0.3);
                    float blend = clamp(0.5 + h * 0.38 + swell * 0.14, 0.0, 1.0);
                    diffuseColor.rgb = mix(uDeepColor, uShallowColor, blend);`
                )
                .replace(
                    '#include <normal_fragment_maps>',
                    `#include <normal_fragment_maps>
                    float eps = 0.28;
                    float hC = seaWaveHeight(vSeaWorldPos.xz, uTime);
                    float hX = seaWaveHeight(vSeaWorldPos.xz + vec2(eps, 0.0), uTime);
                    float hZ = seaWaveHeight(vSeaWorldPos.xz + vec2(0.0, eps), uTime);
                    vec3 wavePerturb = normalize(vec3((hC - hX) * 0.85, 1.0, (hC - hZ) * 0.85));
                    normal = normalize(normal + (wavePerturb - vec3(0.0, 1.0, 0.0)) * 0.32);`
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
השתמש בקוד בזהירות.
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
if (this.waterUniforms) {
const t = performance.now() * 0.001;
this.waterUniforms.uTime.value = t;
// שפל וגאות אחידים, איטיים ועדינים מאוד על כל הים (±0.014 מ' בלבד — לעולם לא עולים על היבשה)
this.waterUniforms.uTide.value = Math.sin(t * 0.65) * 0.014;
this.waterUniforms.uDeepColor.value.setHex(isNight ? 0x041e30 : 0x0a4d73);
this.waterUniforms.uShallowColor.value.setHex(isNight ? 0x0c4a6e : 0x1b96ad);
this.waterUniforms.uFoamColor.value.setHex(isNight ? 0x38bdf8 : 0xdff5ff);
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

<FollowUp>
החלף את כל הקובץ **`js/world.js`** בבלוק המלא הזה, שמור והרץ את **`deploy.bat`** – עכשיו לכל הים יש שפל וגאות אחידים, עדינים וכמעט בלתי מורגשים מבלי לעלות על היבשה! שלח לי את הקובץ הבא שתרצה שנשדרג.
</FollowUp>
