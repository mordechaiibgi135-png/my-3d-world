מצאתי את הסיבה המדויקת! ב-js/world.js (בשורה 238), מערך ה-animations של כל chunk מועבר אל updateAmusementAnimations(chunk.animations, timeSec). הפונקציה הזו מצפה לאובייקטים של פארק השעשועים, ולכן היא מתעלמת מהפונקציה הישירה שדחפנו עבור השלג.
נוכל לתקן את זה בצורה הכי נקייה שיש בתוך js/world.js:
1. נסנן או נריץ כל פונקציה שנמצאת ב-chunk.animations (כמו השלג שלנו, ובעתיד גם עשן מהר הגעש), ובמקביל נמשיך להעביר את האובייקטים של פארק השעשועים אל updateAmusementAnimations.
2. נחשב dt אמיתי בין פריימים (עם הגבלה ל-0.05 שניות כדי שהשלג לא יקפוץ אם הטאב ברקע).

קובץ מלא ומעודכן: js/world.js

החלף את כל התוכן של js/world.js בקוד הבא (כולל תיקון האנימציה של השלג ושמירה על כל הלוגיקה הקיימת):
javascript
import * as THREE from 'three';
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
        this.lastAnimTime = performance.now() * 0.001;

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
const dt = Math.min(timeSec - this.lastAnimTime, 0.05);
this.lastAnimTime = timeSec;
for (const chunk of this.activeChunks.values()) {
if (!chunk.animations || chunk.animations.length === 0) continue;
const amusementItems = [];
for (let i = 0; i < chunk.animations.length; i++) {
const anim = chunk.animations[i];
if (typeof anim === 'function') {
anim(dt, timeSec);
} else {
amusementItems.push(anim);
}
}
if (amusementItems.length > 0) {
updateAmusementAnimations(amusementItems, timeSec);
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

עכשיו פתיתי השלג באזור ההרים יירדו ברכות באופן קבוע!

<FollowUp>
האם תרצה לחזור עכשיו לשדרוג הנוסף של **`volcanoZone.js`** (כולל **עשן וגיצים עולים מהלוע** שכבר נתמכים במערכת האנימציות שתיקנו, **שפוע קעור ולוע שקוע**, או **עיצוב ספציפי לפי החזון שלך**)?
</FollowUp>
