import * as THREE from 'three';

export function createSeaSystem() {
    const uniforms = {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Color(0x0a4d73) },
        uShallowColor: { value: new THREE.Color(0x1b96ad) }
    };

    const material = new THREE.MeshPhongMaterial({
        color: 0x137ca1,
        specular: 0xe0f2fe,
        shininess: 65
    });
    material.userData.shared = true;

    material.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = uniforms.uTime;
        shader.uniforms.uDeepColor = uniforms.uDeepColor;
        shader.uniforms.uShallowColor = uniforms.uShallowColor;

        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', `#include <common>\nvarying vec3 vSeaWorldPos;`)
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

    const update = (timeSec, isNight) => {
        uniforms.uTime.value = timeSec;
        uniforms.uDeepColor.value.setHex(isNight ? 0x041e30 : 0x0a4d73);
        uniforms.uShallowColor.value.setHex(isNight ? 0x0c4a6e : 0x1b96ad);
        material.specular.setHex(isNight ? 0x38bdf8 : 0xf0f9ff);
    };

    return { material, update };
}
