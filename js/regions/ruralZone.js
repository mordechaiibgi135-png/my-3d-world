import * as THREE from 'three';

let cachedRuralAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת כר דשא ואדמה כפרית חמה וטבעית (ללא פסים צעקניים)
function createRuralMeadowTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#567d38';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 18; i++) {
        const px = (i * 89 + 17) % size;
        const py = (i * 149 + 31) % size;
        const rad = 34 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        if (i % 3 === 0) {
            grad.addColorStop(0, 'rgba(128, 108, 72, 0.32)');
        } else if (i % 3 === 1) {
            grad.addColorStop(0, 'rgba(68, 104, 42, 0.45)');
        } else {
            grad.addColorStop(0, 'rgba(108, 144, 68, 0.38)');
        }
        grad.addColorStop(1, 'rgba(86, 125, 56, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1600; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(62, 94, 38, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(122, 158, 78, 0.45)';
        else ctx.fillStyle = 'rgba(96, 134, 60, 0.5)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

// טקסטורת קורות עץ כפרי לאסמים ומבני משק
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

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}

// טקסטורת טיח ואבן כפרית בהירה ונעימה (ללא חלונות מצוירים)
function createRuralPlasterTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 12; i++) {
        const px = (i * 67 + 19) % size;
        const py = (i * 113 + 29) % size;
        const rad = 20 + (i % 4) * 8;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? darkHex : lightHex);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 400; i++) {
        const x = (i * 73) % size;
        const y = (i * 139) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(150, 130, 105, 0.08)' : 'rgba(255, 255, 255, 0.18)';
        ctx.fillRect(x, y, 2, 2);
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

    ctx.fillStyle = '#d9a036';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 650; i++) {
        const x = (i * 43) % size;
        const y = (i * 79) % size;
        ctx.fillStyle = i % 3 === 0 ? '#facc15' : (i % 3 === 1 ? '#b47b1e' : '#eab308');
        ctx.fillRect(x, y, 7, 1.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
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
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 14));
    const coneGeo = markShared(new THREE.ConeGeometry(1, 1, 14));
    const gableRoofGeo = markShared(createGableRoofGeo());

    const greenhouseGeo = markShared(new THREE.CylinderGeometry(3.5, 3.5, 20, 12, 1, false, 0, Math.PI));
    greenhouseGeo.rotateZ(Math.PI / 2);
    greenhouseGeo.rotateY(Math.PI / 2);

    const hayBaleGeo = markShared(new THREE.CylinderGeometry(1.05, 1.05, 1.6, 12));
    hayBaleGeo.rotateZ(Math.PI / 2);

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.36, 2.6, 6));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.9, 0));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 8));

    const meadowMat = markShared(new THREE.MeshStandardMaterial({ map: createRuralMeadowTex(), roughness: 0.94 }));
    const dirtPathMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb89f7d, roughness: 0.92 }));
    const wheatMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdca53a, roughness: 0.85 }));
    const cropRowMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b7a2a, roughness: 0.85 }));

    const barnWoodMat = markShared(new THREE.MeshStandardMaterial({ map: createBarnWoodTex('#a83c24', '#7a2512'), roughness: 0.85 }));
    const oakWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0x8d6346, roughness: 0.85 }));
    const trimStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf6efe4, roughness: 0.8 }));
    const siloMetalMat = markShared(new THREE.MeshStandardMaterial({ map: createSiloMetalTex(), roughness: 0.45, metalness: 0.35 }));
    const steelMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.4 }));
    const hayMat = markShared(new THREE.MeshStandardMaterial({ map: createHayBaleTex(), roughness: 0.9 }));
    const greenhouseMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.55, roughness: 0.25, side: THREE.DoubleSide }));

    const houseWallMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createRuralPlasterTex('#f7f2e8', 'rgba(212, 198, 174, 0.25)', 'rgba(255, 255, 255, 0.28)'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createRuralPlasterTex('#f2e6d4', 'rgba(202, 184, 156, 0.25)', 'rgba(255, 250, 240, 0.28)'), roughness: 0.82 })),
        markShared(new THREE.MeshStandardMaterial({ map: createRuralPlasterTex('#ebe0ce', 'rgba(196, 178, 150, 0.25)', 'rgba(255, 248, 238, 0.28)'), roughness: 0.82 }))
    ];
    const houseRoofMats = [
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#b53d1c', '#731e09', '#d95834'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#9c3214', '#5e1806', '#c24927'), roughness: 0.78 })),
        markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#475569', '#1e293b', '#64748b'), roughness: 0.78 }))
    ];

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b7324, roughness: 0.78, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e5622, roughness: 0.78, flatShading: true }));

    cachedRuralAssets = {
        unitBox, unitPlane, cylGeo, coneGeo, gableRoofGeo, greenhouseGeo, hayBaleGeo,
        trunkGeo, oakCrownGeo, cypressCrownGeo, meadowMat, dirtPathMat, wheatMat, cropRowMat,
        barnWoodMat, oakWoodMat, trimStoneMat, siloMetalMat, steelMat, hayMat, greenhouseMat,
        houseWallMats, houseRoofMats, trunkMat, oakMat, cypressMat
    };
    return cachedRuralAssets;
}
