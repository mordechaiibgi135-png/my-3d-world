import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createMidVillaGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#285923';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(26, 64, 23, 0.55)' : 'rgba(54, 112, 47, 0.42)');
        grad.addColorStop(1, 'rgba(40, 89, 35, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(22, 54, 19, 0.75)';
        else if (t === 1) ctx.fillStyle = 'rgba(62, 124, 54, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(48, 102, 42, 0.65)';
        else ctx.fillStyle = 'rgba(32, 74, 28, 0.65)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function createStuccoTex(baseHex, patchDarkHex, patchLightHex, grainCount, grainAlpha) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 67 + 19) % size;
        const py = (i * 113 + 29) % size;
        const rad = 18 + (i % 5) * 8;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? patchDarkHex : patchLightHex);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < grainCount; i++) {
        const x = (i * 131 + Math.sin(i * 0.9) * 29 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.3) * 29 + size) % size;
        ctx.fillStyle = i % 2 === 0
            ? `rgba(120, 105, 85, ${grainAlpha})`
            : `rgba(255, 255, 255, ${grainAlpha * 1.8})`;
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}

function createDenseRoofTilesTex(baseHex, darkHex, highlightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const rowH = 8;
    const colW = 8;
    for (let y = 0; y < size; y += rowH) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + rowH - 2, size, 2);
        ctx.fillStyle = highlightHex;
        ctx.fillRect(0, y, size, 1.5);

        const offset = ((y / rowH) % 2) * (colW * 0.5);
        for (let x = -colW; x < size + colW; x += colW) {
            ctx.fillStyle = darkHex;
            ctx.fillRect(x + offset, y, 1.5, rowH);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.2, 1.2);
    return tex;
}

function createGableRoofGeo() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0, 1);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    geo.translate(0, 0, -0.5);
    return geo;
}

function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const gableRoofGeo = markShared(createGableRoofGeo());

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.18, 0.3, 2.5, 5));
    const pineTierGeo = markShared(new THREE.ConeGeometry(1.0, 1.0, 6));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.7));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.2, 7));

    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 5));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));

    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: createMidVillaGrassTexture() }));
    const flatRoofMat = markShared(new THREE.MeshLambertMaterial({ color: 0x475569 }));
    const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const sharedBulbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const wallMats = [
        markShared(new THREE.MeshLambertMaterial({ color: 0xfaf8f5 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0xf4ead8 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0xede6d8 })),
        markShared(new THREE.MeshLambertMaterial({ map: createStuccoTex('#f8f6f1', 'rgba(220, 214, 202, 0.20)', 'rgba(255, 255, 255, 0.25)', 600, 0.06) })),
        markShared(new THREE.MeshLambertMaterial({ map: createStuccoTex('#f3e9d6', 'rgba(212, 198, 172, 0.22)', 'rgba(255, 252, 244, 0.25)', 600, 0.06) })),
        markShared(new THREE.MeshLambertMaterial({ map: createStuccoTex('#eee7da', 'rgba(205, 194, 174, 0.22)', 'rgba(255, 250, 242, 0.25)', 600, 0.06) })),
        markShared(new THREE.MeshLambertMaterial({ map: createStuccoTex('#f7f5f0', 'rgba(214, 206, 192, 0.38)', 'rgba(255, 255, 255, 0.45)', 1500, 0.14) })),
        markShared(new THREE.MeshLambertMaterial({ map: createStuccoTex('#f2e8d5', 'rgba(205, 188, 158, 0.42)', 'rgba(255, 250, 240, 0.45)', 1500, 0.14) })),
        markShared(new THREE.MeshLambertMaterial({ map: createStuccoTex('#ece4d4', 'rgba(196, 181, 154, 0.42)', 'rgba(252, 248, 240, 0.42)', 1500, 0.14) }))
    ];

    const roofMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#b91c1c', '#6b0f0f', '#dc2626') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#9a3412', '#4a1605', '#c2410c') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#1e3a8a', '#0f1d4a', '#2563eb') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#334155', '#141c26', '#475569') }))
    ];

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c4033 }));
    const pineMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));
    const oakMat = markShared(new THREE.MeshLambertMaterial({ color: 0x3f8f47, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1b5e20, flatShading: true }));

    cachedVillaAssets = {
        unitBox, unitPlane, gableRoofGeo, trunkGeo, pineTierGeo, oakCrownGeo, cypressCrownGeo,
        poleGeo, bulbGeo, grassMat, flatRoofMat, poleMat, sharedBulbMat,
        wallMats, roofMats, trunkMat, pineMat, oakMat, cypressMat
    };
    return cachedVillaAssets;
}

function addBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

// הצבת עץ בטוחה לחלוטין: בודקת שאין חפיפה עם אף בית (כולל רדיוס צמרת ובליטת גג)
function addSafeVariedTree(group, x, z, treeType, footprints, a) {
    const pad = 2.6;
    for (let i = 0; i < footprints.length; i++) {
        const fp = footprints[i];
        if (x > fp.minX - pad && x < fp.maxX + pad && z > fp.minZ - pad && z < fp.maxZ + pad) {
            return;
        }
    }

    const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
    trunk.position.set(x, 1.25, z);
    group.add(trunk);

    if (treeType === 0) {
        const crown = new THREE.Mesh(a.oakCrownGeo, a.oakMat);
        crown.position.set(x, 3.35, z);
        group.add(crown);
    } else if (treeType === 1) {
        [
            { y: 2.8, r: 1.8, h: 2.1 },
            { y: 4.1, r: 1.35, h: 1.9 },
            { y: 5.3, r: 0.9, h: 1.6 }
        ].forEach(tier => {
            const cone = new THREE.Mesh(a.pineTierGeo, a.pineMat);
            cone.scale.set(tier.r, tier.h, tier.r);
            cone.position.set(x, tier.y, z);
            group.add(cone);
        });
    } else {
        const cypress = new THREE.Mesh(a.cypressCrownGeo, a.cypressMat);
        cypress.position.set(x, 3.9, z);
        group.add(cypress);
    }
}

function addVillaHouse(group, colliders, footprints, x, z, w, h, d, wallMat, roofMat, isFlat, rotateRoof90, isTwoStory, a) {
    addBox(group, colliders, a.unitBox, x, h * 0.5, z, w, h, d, wallMat, true);
    footprints.push({
        minX: x - w * 0.5,
        maxX: x + w * 0.5,
        minZ: z - d * 0.5,
        maxZ: z + d * 0.5
    });

    let topY = h;
    let topW = w;
    let topD = d;

    if (isTwoStory) {
        const h2 = 2.6;
        topW = w * 0.74;
        topD = d * 0.76;
        addBox(group, colliders, a.unitBox, x, h + h2 * 0.5, z, topW, h2, topD, wallMat, false);
        topY = h + h2;
    }

    if (isFlat) {
        addBox(group, colliders, a.unitBox, x, topY + 0.18, z, topW + 0.5, 0.36, topD + 0.5, a.flatRoofMat, false);
    } else {
        const roof = new THREE.Mesh(a.gableRoofGeo, roofMat);
        const roofH = Math.min(topW, topD) * 0.34;
        if (rotateRoof90) {
            roof.scale.set(topD + 0.6, roofH, topW + 0.6);
            roof.rotation.y = Math.PI / 2;
        } else {
            roof.scale.set(topW + 0.6, roofH, topD + 0.6);
        }
        roof.position.set(x, topY, z);
        group.add(roof);
    }
}

