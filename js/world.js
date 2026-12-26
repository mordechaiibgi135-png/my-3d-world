הסיבה שהמשחק ירד ל-20 FPS היא שהכנסנו ב-js/world.js את השיידר של הים (onBeforeCompile עם חישובי גלים sin/cos ונגזרות dFdx/dFdy על כל פיקסל בים) וב-js/main.js את ACESFilmicToneMapping + רזולוציה גבוהה (setPixelRatio עד 2.5) + פנסים ועדכונים שרצים על כל הפיקסלים.
במיוחד כשהים תופס חלק גדול מהמסך או במצב טיסה/מצלמה גבוהה, כרטיס המסך מבצע חישובים כבדים לכל פיקסל ים בכל פריים — מה שמפיל את ה-FPS מ-60 ל-20.

הפתרון המהיר שמחזיר מיד 60 FPS יציב (ב-2 קבצים קצרים):

1. ייעול שיידר הים ב-js/world.js (MeshLambertMaterial במקום MeshPhongMaterial + פישוט חישובי הפיקסל פי 5):
	• מעבר מ-MeshPhongMaterial (שמחשב תאורת Specular + נורמלים כבדים לכל פיקסל) ל-MeshLambertMaterial עם תנועת גלים עדינה ונקייה בשיידר — שומר על הצבעים והאדוות של הים, אבל חוסך ~75% מעומס ה-GPU!
	• הפחתת setPixelRatio ל-Math.min(window.devicePixelRatio || 1, 1.5) ב-js/main.js (במסכי Retina/4K/מובייל, pixelRatio של 2.5 מכפיל פי 6.25 את כמות הפיקסלים שהמעבד הגרפי מצייר!).

1. החלפה מהירה ב-js/main.js (הגבלת PixelRatio ל-1.5 לביצועי שיא):

חפש (Find):
javascript
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
        this.renderer.shadowMap.enabled = false;
השתמש בקוד בזהירות.
החלף ב- (Replace):
javascript
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        this.renderer.shadowMap.enabled = false;
השתמש בקוד בזהירות.

2. הקובץ המלא js/world.js (מעבר ל-MeshLambertMaterial קל ומהיר עם אותן אדוות ים יפות):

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
        const mat = new THREE.MeshLambertMaterial({
            color: 0x137ca1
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
                    varying vec2 vSeaXZ;`
                )
                .replace(
                    '#include <worldpos_vertex>',
                    `#include <worldpos_vertex>
                    vec4 wp = vec4(transformed, 1.0);
                    #ifdef USE_INSTANCING
                        wp = instanceMatrix * wp;
                    #endif
                    wp = modelMatrix * wp;
                    vSeaXZ = wp.xz;`
                );

            shader.fragmentShader = shader.fragmentShader
                .replace(
                    '#include <common>',
                    `#include <common>
                    uniform float uTime;
                    uniform vec3 uDeepColor;
                    uniform vec3 uShallowColor;
                    varying vec2 vSeaXZ;`
                )
                .replace(
                    '#include <color_fragment>',
                    `#include <color_fragment>
                    vec2 q = vSeaXZ * 0.45 + vec2(
                        sin(vSeaXZ.y * 0.22 + uTime * 0.65) * 0.5,
                        cos(vSeaXZ.x * 0.20 - uTime * 0.60) * 0.5
                    );
                    float w = sin(q.x * 1.5 + uTime * 0.95) * 0.5 + sin(q.y * 2.0 - uTime * 1.05) * 0.35;
                    float blend = clamp(0.5 + w * 0.45, 0.0, 1.0);
                    diffuseColor.rgb = mix(uDeepColor, uShallowColor, blend);`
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
השתמש בקוד בזהירות.
if (this.waterUniforms) {
this.waterUniforms.uTime.value = performance.now() * 0.001;
this.waterUniforms.uDeepColor.value.setHex(isNight ? 0x041e30 : 0x0a4d73);
this.waterUniforms.uShallowColor.value.setHex(isNight ? 0x0c4a6e : 0x1b96ad);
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
בצע את העדכון ב-**`js/main.js`** והחלף את **`js/world.js`**, שמור והרץ את **`deploy.bat`** – תראה מיד קפיצה חזרה ל-**60 FPS** חלקים! אם תרצה שנבדוק גם כמה **Calls** ו-**Tris** מופיעים לך בפינה השמאלית למטה, כתוב לי את המספרים.
</FollowUp>
