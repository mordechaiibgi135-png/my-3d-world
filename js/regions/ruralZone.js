import * as THREE from 'three';

let cachedRuralAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createRuralMeadowTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#567a3a';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89 + 17) % size;
        const py = (i * 149 + 31) % size;
        const rad = 36 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(68, 98, 44, 0.42)' : 'rgba(102, 138, 66, 0.35)');
        grad.addColorStop(1, 'rgba(86, 122, 58, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(64, 92, 40, 0.5)';
        else if (t === 1) ctx.fillStyle = 'rgba(114, 150, 76, 0.42)';
        else ctx.fillStyle = 'rgba(92, 128, 58, 0.45)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createNaturalFieldTex(baseHex, furrowHex, cropHex) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const step = 32;
    for (let x = 0; x < size; x += step) {
        ctx.fillStyle = furrowHex;
        ctx.fillRect(x, 0, 7, size);

        if (cropHex) {
            ctx.fillStyle = cropHex;
            ctx.fillRect(x + 11, 0, 14, size);
        }
    }

    for (let i = 0; i < 600; i++) {
        const x = (i * 97) % size;
        const y = (i * 173) % size;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
}

function createBarnWoodTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#8f4a32';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(78, 36, 22, 0.38)';
    for (let x = 0; x < size; x += 12) {
        ctx.fillRect(x, 0, 2, size);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}

function createSiloMetalTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 16) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0, y, size, 2.5);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(0, y + 2.5, size, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createHayBaleTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cfa04c';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 500; i++) {
        const x = (i * 43) % size;
        const y = (i * 79) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(234, 198, 118, 0.45)' : 'rgba(166, 120, 46, 0.35)';
        ctx.fillRect(x, y, 6, 1.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createTerracottaTileTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 8) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + 6, size, 2);
        ctx.fillStyle = lightHex;
        ctx.fillRect(0, y, size, 1.5);
        const off = ((y / 8) % 2) * 4;
        for (let x = -8; x < size + 8; x += 8) ctx.fillRect(x + off, y, 1.5, 8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.5);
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

function getRuralAssets() {
    if (cachedRuralAssets) return cachedRuralAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 16));
    const coneGeo = markShared(new THREE.ConeGeometry(1, 1, 16));
    const gableRoofGeo = markShared(createGableRoofGeo());

    const greenhouseGeo = markShared(new THREE.CylinderGeometry(3.4, 3.4, 19, 14, 1, false, 0, Math.PI));
    greenhouseGeo.rotateZ(Math.PI / 2);
    greenhouseGeo.rotateY(Math.PI / 2);

    const hayBaleGeo = markShared(new THREE.CylinderGeometry(1.0, 1.0, 1.5, 12));
    hayBaleGeo.rotateZ(Math.PI / 2);

    const plantBushGeo = markShared(new THREE.DodecahedronGeometry(0.4, 0));
    const veggieFruitGeo = markShared(new THREE.SphereGeometry(0.11, 6, 5));
    const fieldCabbageGeo = markShared(new THREE.DodecahedronGeometry(0.36, 0));
    const wheatClumpGeo = markShared(new THREE.ConeGeometry(0.32, 0.95, 5));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.36, 2.6, 6));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.9, 0));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 8));

    const meadowMat = markShared(new THREE.MeshStandardMaterial({ map: createRuralMeadowTex(), roughness: 0.94 }));
    const plowedFieldMat = markShared(new THREE.MeshStandardMaterial({ map: createNaturalFieldTex('#7a5c43', '#5c432e', null), roughness: 0.94 }));
    const wheatFieldMat = markShared(new THREE.MeshStandardMaterial({ map: createNaturalFieldTex('#9c7d48', '#785e32', '#cfa44c'), roughness: 0.9 }));
    const greenFieldMat = markShared(new THREE.MeshStandardMaterial({ map: createNaturalFieldTex('#69503b', '#523c2a', '#487334'), roughness: 0.92 }));

    const patioStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdfd5c5, roughness: 0.88 }));
    const trimStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf6efe4, roughness: 0.8 }));
    const concreteTowerMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.86 }));
    const barnWoodMat = markShared(new THREE.MeshStandardMaterial({ map: createBarnWoodTex(), roughness: 0.86 }));
    const farmHouseMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf3eadc, roughness: 0.84 }));
    const siloMetalMat = markShared(new THREE.MeshStandardMaterial({ map: createSiloMetalTex(), roughness: 0.45, metalness: 0.35 }));
    const steelMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.4 }));
    const hayMat = markShared(new THREE.MeshStandardMaterial({ map: createHayBaleTex(), roughness: 0.9 }));
    const greenhouseMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.42, roughness: 0.25, side: THREE.DoubleSide }));
    const soilBedMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.95 }));
    const plantBushMat = markShared(new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.78, flatShading: true }));
    const fieldCabbageMat = markShared(new THREE.MeshStandardMaterial({ color: 0x4d8c3a, roughness: 0.78, flatShading: true }));
    const veggieFruitMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
    const wheatStalkMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdca842, roughness: 0.85, flatShading: true }));

    // חומרי טרקטור חקלאי
    const tractorRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5, metalness: 0.25 }));
    const tireRubberMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));

    const roofTerracottaMat = markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#b34b2e', '#752713', '#cf6648'), roughness: 0.78 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#475569', '#1e293b', '#64748b'), roughness: 0.78 }));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3d6e29, roughness: 0.78, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x265425, roughness: 0.78, flatShading: true }));

    cachedRuralAssets = {
        unitBox, unitPlane, cylGeo, coneGeo, gableRoofGeo, greenhouseGeo, hayBaleGeo,
        plantBushGeo, veggieFruitGeo, fieldCabbageGeo, wheatClumpGeo, trunkGeo, oakCrownGeo, cypressCrownGeo,
        meadowMat, plowedFieldMat, wheatFieldMat, greenFieldMat, patioStoneMat, trimStoneMat,
        concreteTowerMat, barnWoodMat, farmHouseMat, siloMetalMat, steelMat, hayMat,
        greenhouseMat, soilBedMat, plantBushMat, fieldCabbageMat, veggieFruitMat, wheatStalkMat,
        tractorRedMat, tireRubberMat, roofTerracottaMat, roofSlateMat, trunkMat, oakMat, cypressMat
    };
    return cachedRuralAssets;
}

function buildBatchedInstances(group, geo, mat, items) {
    if (!items || items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        _dummy.position.set(it.x, it.y, it.z);
        _dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
        _dummy.scale.set(it.sx, it.sy, it.sz);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
    }
    group.add(im);
}
