import * as THREE from 'three';

let cachedRuralAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת שדה כפרי טבעי (ירוק-זהוב עשיר בסגנון היער והפרדסים)
function createRuralMeadowTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#477829';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(56, 98, 32, 0.50)' : 'rgba(98, 146, 52, 0.42)');
        grad.addColorStop(1, 'rgba(71, 120, 41, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(48, 86, 26, 0.70)';
        else if (t === 1) ctx.fillStyle = 'rgba(116, 164, 62, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(88, 138, 46, 0.65)';
        else ctx.fillStyle = 'rgba(60, 104, 34, 0.60)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

// טקסטורת תלמים חרושים לשדות חקלאיים (אדמה או חיטה זהובה)
function createPlowedFieldTex(baseHex, furrowDarkHex, furrowLightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const rowH = 8;
    for (let y = 0; y < size; y += rowH) {
        ctx.fillStyle = furrowDarkHex;
        ctx.fillRect(0, y, size, 3);
        ctx.fillStyle = furrowLightHex;
        ctx.fillRect(0, y + 3, size, 2);
    }

    for (let i = 0; i < 400; i++) {
        const x = (i * 47) % size;
        const y = (i * 83) % size;
        ctx.fillStyle = i % 2 === 0 ? furrowDarkHex : furrowLightHex;
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}

// טקסטורת קיר אסם עץ כפרי
function createBarnWoodTex(baseHex, plankHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 12) {
        ctx.fillStyle = plankHex;
        ctx.fillRect(x, 0, 2, size);
    }

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, size, 6);
    ctx.fillRect(0, size - 6, size, 6);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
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
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));
    const gableRoofGeo = markShared(createGableRoofGeo());

    const greenhouseGeo = markShared(new THREE.CylinderGeometry(3.4, 3.4, 18, 12, 1, false, 0, Math.PI));
    greenhouseGeo.rotateZ(Math.PI / 2);

    const hayBaleGeo = markShared(new THREE.CylinderGeometry(1.15, 1.15, 1.7, 10));
    hayBaleGeo.rotateZ(Math.PI / 2);

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.2, 0.34, 2.6, 5));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(1.85));

    const meadowMat = markShared(new THREE.MeshLambertMaterial({ map: createRuralMeadowTex() }));
    const soilFieldMat = markShared(new THREE.MeshLambertMaterial({ map: createPlowedFieldTex('#6b4423', '#4a2e16', '#82552e') }));
    const wheatFieldMat = markShared(new THREE.MeshLambertMaterial({ map: createPlowedFieldTex('#d99b26', '#b47b16', '#eab308') }));
    const greenCropMat = markShared(new THREE.MeshLambertMaterial({ map: createPlowedFieldTex('#4d7c0f', '#365314', '#65a30d') }));

    const barnRedMat = markShared(new THREE.MeshLambertMaterial({ map: createBarnWoodTex('#991b1b', '#6b1111') }));
    const barnRoofMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const siloMetalMat = markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
    const steelLegMat = markShared(new THREE.MeshLambertMaterial({ color: 0x475569 }));
    const waterTankMat = markShared(new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
    const redStripeMat = markShared(new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
    const hayMat = markShared(new THREE.MeshLambertMaterial({ color: 0xeab308 }));
    const greenhouseMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
    const cropRowMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32 }));

    const houseWallMats = [
        markShared(new THREE.MeshLambertMaterial({ color: 0xfaf8f5 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0xf4ead8 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0xede6d8 }))
    ];
    const houseRoofMats = [
        markShared(new THREE.MeshLambertMaterial({ color: 0xb91c1c })),
        markShared(new THREE.MeshLambertMaterial({ color: 0x9a3412 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }))
    ];

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const crownMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));

    cachedRuralAssets = {
        unitBox, unitPlane, cylGeo, gableRoofGeo, greenhouseGeo, hayBaleGeo, trunkGeo, crownGeo,
        meadowMat, soilFieldMat, wheatFieldMat, greenCropMat, barnRedMat, barnRoofMat,
        siloMetalMat, steelLegMat, waterTankMat, redStripeMat, hayMat, greenhouseMat, cropRowMat,
        houseWallMats, houseRoofMats, trunkMat, crownMat
    };
    return cachedRuralAssets;
}

function addBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addSafeRuralTree(group, x, z, footprints, a) {
    const pad = 2.6;
    for (let i = 0; i < footprints.length; i++) {
        const fp = footprints[i];
        if (x > fp.minX - pad && x < fp.maxX + pad && z > fp.minZ - pad && z < fp.maxZ + pad) return;
    }
    const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
    trunk.position.set(x, 1.3, z);
    const crown = new THREE.Mesh(a.crownGeo, a.crownMat);
    crown.position.set(x, 3.6, z);
    group.add(trunk, crown);
}

function addRuralBuilding(group, colliders, footprints, x, z, w, h, d, wallMat, roofMat, rotate90, a) {
    addBox(group, colliders, a.unitBox, x, h * 0.5, z, w, h, d, wallMat, true);
    footprints.push({ minX: x - w * 0.5, maxX: x + w * 0.5, minZ: z - d * 0.5, maxZ: z + d * 0.5 });

    const roof = new THREE.Mesh(a.gableRoofGeo, roofMat);
    const roofH = Math.min(w, d) * 0.36;
    if (rotate90) {
        roof.scale.set(d + 0.7, roofH, w + 0.7);
        roof.rotation.y = Math.PI / 2;
    } else {
        roof.scale.set(w + 0.7, roofH, d + 0.7);
    }
    roof.position.set(x, h, z);
    group.add(roof);
}
