import * as THREE from 'three';

let cachedBeachAssets = null;

function createRichSandTextures() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    const b = document.createElement('canvas');
    b.width = size; b.height = size;
    const bCtx = b.getContext('2d');

    // 1. בסיס חול זהוב-דבש חם
    ctx.fillStyle = '#e7c66b';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // 2. כתמי חול רכים וטבעיים
    for (let i = 0; i < 16; i++) {
        const px = (i * 103) % size;
        const py = (i * 157) % size;
        const rad = 75 + (i % 4) * 30;
        const grad = ctx.createRadialGradient(px, py, 10, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(196, 154, 62, 0.24)' : 'rgba(255, 238, 174, 0.26)');
        grad.addColorStop(1, 'rgba(231, 198, 107, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    }

    // 3. גלי חול עדינים וטבעיים (מרוככים בהרבה!)
    for (let y = 0; y < size; y += 28) {
        ctx.beginPath();
        bCtx.beginPath();
        for (let x = 0; x <= size; x += 8) {
            const waveY = y + Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 3.2;
            if (x === 0) { ctx.moveTo(x, waveY); bCtx.moveTo(x, waveY); }
            else { ctx.lineTo(x, waveY); bCtx.lineTo(x, waveY); }
        }
        ctx.strokeStyle = 'rgba(182, 140, 52, 0.14)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        bCtx.strokeStyle = '#6c6c6c';
        bCtx.lineWidth = 3;
        bCtx.stroke();

        // פס אור עדין על רכס גל החול
        ctx.beginPath();
        for (let x = 0; x <= size; x += 8) {
            const waveY = y - 2.0 + Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 3.2;
            if (x === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
        }
        ctx.strokeStyle = 'rgba(255, 246, 204, 0.16)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
    }

    // 4. גרגירי החול המושלמים (4,200 גרגירים)
    for (let i = 0; i < 4200; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 60 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 60 + size) % size;
        const t = i % 6;
        if (t === 0) ctx.fillStyle = 'rgba(156, 118, 44, 0.42)';
        else if (t === 1) ctx.fillStyle = 'rgba(255, 248, 224, 0.6)';
        else ctx.fillStyle = 'rgba(210, 172, 78, 0.35)';
        const dotSize = (t <= 1 && i % 3 === 0) ? 2.5 : 1.5;
        ctx.fillRect(x, y, dotSize, dotSize);

        if (i % 3 === 0) {
            bCtx.fillStyle = i % 2 === 0 ? '#9c9c9c' : '#646464';
            bCtx.fillRect(x, y, 2, 2);
        }
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(1.5, 1.5);

    const bumpTex = new THREE.CanvasTexture(b);
    bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(1.5, 1.5);

    return { mapTex, bumpTex };
}
function getBeachAssets() {
    if (cachedBeachAssets) return cachedBeachAssets;

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const { mapTex, bumpTex } = createRichSandTextures();
    const sandMat = new THREE.MeshStandardMaterial({
        map: mapTex,
        bumpMap: bumpTex,
        bumpScale: 0.28,
        roughness: 0.94
    });

    const palmSegGeo = new THREE.CylinderGeometry(0.28, 0.42, 1.65, 10);
    const coconutGeo = new THREE.SphereGeometry(0.28, 8, 8);
    const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x6d4c33, roughness: 0.9, flatShading: true });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.72, side: THREE.DoubleSide });
    const palmLeafLightMat = new THREE.MeshStandardMaterial({ color: 0x3d9140, roughness: 0.72, side: THREE.DoubleSide });
    const coconutMat = new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.85 });

    cachedBeachAssets = {
        unitBox, unitPlane, sandMat,
        palmSegGeo, coconutGeo, palmTrunkMat, palmLeafMat, palmLeafLightMat, coconutMat
    };
    return cachedBeachAssets;
}

function beachHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

function addRealisticCoconutPalm(group, x, z, scale, rotY, a) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.set(scale, scale, scale);
    g.rotation.y = rotY;

    let curY = 0, curX = 0;
    for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(a.palmSegGeo, a.palmTrunkMat);
        const s = 1 - i * 0.05;
        seg.scale.set(s, 1, s);
        const tilt = (i + 1) * 0.045;
        seg.rotation.z = -tilt;
        curX += Math.sin(tilt) * 1.45;
        curY += Math.cos(tilt) * 1.45;
        seg.position.set(curX, curY - 0.7, 0);
        g.add(seg);
    }

    [[0.28, -0.22, 0.2], [-0.25, -0.26, -0.2], [0.1, -0.18, -0.28], [-0.15, -0.24, 0.22]].forEach(([cx, cy, cz]) => {
        const nut = new THREE.Mesh(a.coconutGeo, a.coconutMat);
        nut.position.set(curX + cx, curY + cy, cz);
        g.add(nut);
    });

    for (let f = 0; f < 12; f++) {
        const isUpper = f < 6;
        const ang = ((f % 6) / 6) * Math.PI * 2 + (isUpper ? 0.5 : 0);
        const frondGroup = new THREE.Group();
        frondGroup.position.set(curX, curY + (isUpper ? 0.22 : 0.05), 0);
        frondGroup.rotation.y = ang;

        const inner = new THREE.Mesh(a.unitBox, isUpper ? a.palmLeafLightMat : a.palmLeafMat);
        inner.scale.set(0.95, 0.07, 2.5);
        inner.position.set(0, isUpper ? 0.45 : 0.22, 1.2);
        inner.rotation.x = isUpper ? -0.35 : -0.15;

        const outer = new THREE.Mesh(a.unitBox, isUpper ? a.palmLeafMat : a.palmLeafLightMat);
        outer.scale.set(0.68, 0.06, 2.3);
        outer.position.set(0, isUpper ? 0.1 : -0.25, 3.2);
        outer.rotation.x = isUpper ? 0.25 : 0.48;

        frondGroup.add(inner, outer);
        g.add(frondGroup);
    }
    group.add(g);
}

export function buildBeachSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getBeachAssets();
    const seed = gx * 41.7 + gz * 89.3 + idx * 17.1;

    const sand = new THREE.Mesh(a.unitPlane, a.sandMat);
    sand.scale.set(75, 75, 1); sand.rotation.x = -Math.PI / 2; sand.position.set(bx, 0.04, bz);
    group.add(sand);

    const targetPalms = 1 + Math.floor(beachHash(seed + 5.5) * 3);
    const palms = [];
    for (let attempt = 0; attempt < 30 && palms.length < targetPalms; attempt++) {
        const px = bx + (beachHash(seed + attempt * 23.1 + 3) - 0.5) * 46;
        const pz = bz + (beachHash(seed + attempt * 37.9 + 7) - 0.5) * 46;
        const scale = 0.48 + beachHash(seed + attempt * 11.3) * 0.24;
        const treeRadius = 4.6 * scale;

        const touchesPalm = palms.some(pl => Math.hypot(px - pl.x, pz - pl.z) < (pl.r + treeRadius + 1.5));
        if (!touchesPalm) {
            palms.push({ x: px, z: pz, r: treeRadius });
            addRealisticCoconutPalm(group, px, pz, scale, beachHash(seed + attempt * 2.1) * 6.28, a);
        }
    }
}
