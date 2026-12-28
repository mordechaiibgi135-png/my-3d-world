import * as THREE from 'three';

let cachedIndAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createProportionalFactoryTex(baseHex, ribHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = ribHex;
    for (let x = 0; x < 128; x += 4) ctx.fillRect(x, 0, 1.5, 128);
    ctx.fillStyle = '#94a3b8';
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 6; col++) ctx.fillRect(6 + col * 20, 10 + row * 28, 12, 8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    return tex;
}

function createContainerTex(hex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let x = 6; x < 122; x += 5) ctx.fillRect(x, 4, 2, 56);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 124, 60);
    return new THREE.CanvasTexture(c);
}

function createAsphaltPadTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);
    ctx.strokeRect(65, 65, 62, 62);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}

function getIndAssets() {
    if (cachedIndAssets) return cachedIndAssets;

    cachedIndAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        cylGeo: markShared(new THREE.CylinderGeometry(1, 1, 1, 14)),
        coolingTowerGeo: markShared(new THREE.CylinderGeometry(5.2, 7.2, 24, 16)),
        smokeGeo: markShared(new THREE.DodecahedronGeometry(1.0, 0)),
        padMat: markShared(new THREE.MeshStandardMaterial({ map: createAsphaltPadTex(), roughness: 0.9 })),
        factoryMat1: markShared(new THREE.MeshStandardMaterial({ map: createProportionalFactoryTex('#4b5563', '#374151'), roughness: 0.65, metalness: 0.25 })),
        factoryMat2: markShared(new THREE.MeshStandardMaterial({ map: createProportionalFactoryTex('#52525b', '#3f3f46'), roughness: 0.65, metalness: 0.25 })),
        factoryMat3: markShared(new THREE.MeshStandardMaterial({ map: createProportionalFactoryTex('#334155', '#1e293b'), roughness: 0.6, metalness: 0.3 })),
        roofDarkMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })),
        bayDoorMat: markShared(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 })),
        chimneyConcreteMat: markShared(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })),
        chimneyRedMat: markShared(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 })),
        chimneyWhiteMat: markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })),
        siloSilverMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.5, roughness: 0.35 })),
        craneYellowMat: markShared(new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.35, roughness: 0.5 })),
        pipeMat: markShared(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.55, roughness: 0.4 })),
        smokeMat: markShared(new THREE.MeshLambertMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.48 })),
        containerMats: ['#b91c1c', '#1d4ed8', '#d97706', '#15803d', '#c2410c'].map(
            col => markShared(new THREE.MeshStandardMaterial({ map: createContainerTex(col), roughness: 0.6, metalness: 0.2 }))
        )
    };
    return cachedIndAssets;
}

function addIndBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addChimneySmoke(group, animations, x, y, z, baseScale, a) {
    if (!animations) return;
    const puffs = Array.from({ length: 6 }, (_, i) => {
        const m = new THREE.Mesh(a.smokeGeo, a.smokeMat);
        group.add(m);
        return { mesh: m, phase: i / 6 };
    });
    animations.push((dt = 0.016, time = 0) => {
        for (let i = 0; i < puffs.length; i++) {
            const p = puffs[i];
            p.phase = (p.phase + dt * 0.14) % 1;
            const sc = baseScale * (1.1 + p.phase * 2.6);
            p.mesh.position.set(
                x + p.phase * 3.2 + Math.sin(time + i) * 0.55,
                y + p.phase * 14,
                z + Math.cos(time * 0.8 + i) * 0.55
            );
            p.mesh.scale.set(sc, sc * 0.78, sc);
            p.mesh.rotation.y = time * 0.4 + i;
        }
    });
}

function addTallChimney(group, x, z, height, radius, a, animations = null) {
    const body = new THREE.Mesh(a.cylGeo, a.chimneyConcreteMat);
    body.scale.set(radius, height, radius); body.position.set(x, height / 2, z);
    const band1 = new THREE.Mesh(a.cylGeo, a.chimneyRedMat);
    band1.scale.set(radius * 1.03, 1.8, radius * 1.03); band1.position.set(x, height - 0.9, z);
    const band2 = new THREE.Mesh(a.cylGeo, a.chimneyWhiteMat);
    band2.scale.set(radius * 1.03, 1.8, radius * 1.03); band2.position.set(x, height - 2.7, z);
    group.add(body, band1, band2);
    if (animations) addChimneySmoke(group, animations, x, height - 0.2, z, radius * 1.35, a);
}

function addContainerStack(group, colliders, x, z, tiers, colorOffset, a) {
    for (let t = 0; t < tiers; t++) {
        const mat = a.containerMats[(colorOffset + t * 2) % a.containerMats.length];
        addIndBox(group, colliders, a.unitBox, x, 1.3 + t * 2.6, z, 2.8, 2.6, 7.0, mat, t === 0);
    }
}

export function buildIndustrySlot(group, colliders, bx, bz, gx, gz, idx, animations) {
    const a = getIndAssets();
    const variant = (Math.abs(gx * 3 + gz * 5) + idx) % 5;
    const smokeAnim = (Math.abs(gx * 7 + gz * 13) % 10) === 0 ? animations : null;

    const pad = new THREE.Mesh(a.unitPlane, a.padMat);
    pad.scale.set(64, 64, 1); pad.rotation.x = -Math.PI / 2; pad.position.set(bx, 0.06, bz);
    group.add(pad);

    if (variant === 0) {
        addIndBox(group, colliders, a.unitBox, bx - 6, 9.5, bz - 4, 38, 19, 34, a.factoryMat1);
        addIndBox(group, colliders, a.unitBox, bx - 6, 19.3, bz - 4, 38.8, 0.6, 34.8, a.roofDarkMat, false);
        addIndBox(group, colliders, a.unitBox, bx - 6, 3.8, bz + 17, 34, 7.6, 8, a.factoryMat2);
        [-14, -4, 6].forEach(dx => addIndBox(group, colliders, a.unitBox, bx + dx, 2.1, bz + 21.1, 3.6, 4.2, 0.3, a.bayDoorMat, false));
        [-10, 2].forEach(oz => addIndBox(group, colliders, a.unitBox, bx - 6, 20.6, bz + oz - 4, 28, 2.0, 4.2, a.pipeMat, false));
        addTallChimney(group, bx + 19, bz - 15, 36, 1.25, a);
        addTallChimney(group, bx + 19, bz - 2, 32, 1.15, a);
        addTallChimney(group, bx + 19, bz + 11, 38, 1.3, a, smokeAnim);
    } else if (variant === 1) {
        [-20, -15, -10, -5, 0, 5, 10, 15, 20].forEach((ox, rIdx) => {
            addContainerStack(group, colliders, bx + ox, bz - 12, (rIdx % 3) + 2, rIdx, a);
            addContainerStack(group, colliders, bx + ox, bz + 12, ((rIdx + 1) % 3) + 2, rIdx + 2, a);
        });
        addIndBox(group, colliders, a.unitBox, bx - 24, 7.0, bz - 12, 0.9, 14, 0.9, a.craneYellowMat, false);
        addIndBox(group, colliders, a.unitBox, bx + 24, 7.0, bz - 12, 0.9, 14, 0.9, a.craneYellowMat, false);
        addIndBox(group, colliders, a.unitBox, bx, 14.3, bz - 12, 50, 1.1, 1.4, a.craneYellowMat, false);
    } else if (variant === 2) {
        [[-16, -15], [-3, -15], [-16, 0], [-3, 0], [-16, 15], [-3, 15]].forEach(([ox, oz], i) => {
            const h = 21 + (i % 2) * 5;
            const silo = new THREE.Mesh(a.cylGeo, a.siloSilverMat);
            silo.scale.set(4.6, h, 4.6); silo.position.set(bx + ox, h / 2, bz + oz);
            group.add(silo);
            colliders.push(new THREE.Box3().setFromObject(silo));
        });
        addIndBox(group, colliders, a.unitBox, bx + 15, 8.0, bz + 6, 18, 16, 30, a.factoryMat3);
        addIndBox(group, colliders, a.unitBox, bx + 1, 16.5, bz + 4, 28, 1.1, 1.2, a.pipeMat, false);
        addTallChimney(group, bx + 16, bz - 16, 34, 1.15, a, smokeAnim);
    } else if (variant === 3) {
        addIndBox(group, colliders, a.unitBox, bx, 9.0, bz - 11, 50, 18, 24, a.factoryMat2);
        addIndBox(group, colliders, a.unitBox, bx, 18.3, bz - 11, 51, 0.6, 25, a.roofDarkMat, false);
        [-18, -9, 0, 9, 18].forEach(dx => addIndBox(group, colliders, a.unitBox, bx + dx, 2.2, bz + 1.1, 3.8, 4.4, 0.3, a.bayDoorMat, false));
        addTallChimney(group, bx - 21, bz + 16, 32, 1.1, a, smokeAnim);
        [-12, -6, 0, 6, 12, 18].forEach((ox, i) => addContainerStack(group, colliders, bx + ox, bz + 15, (i % 2) + 2, i + 1, a));
    } else {
        addIndBox(group, colliders, a.unitBox, bx - 9, 10.5, bz + 8, 34, 21, 30, a.factoryMat3);
        [[-13, -16], [5, -16]].forEach(([ox, oz]) => {
            const tower = new THREE.Mesh(a.coolingTowerGeo, a.chimneyConcreteMat);
            tower.position.set(bx + ox, 12, bz + oz);
            group.add(tower);
            colliders.push(new THREE.Box3().setFromObject(tower));
        });
        addTallChimney(group, bx + 18, bz + 14, 40, 1.35, a, smokeAnim);
    }
}
