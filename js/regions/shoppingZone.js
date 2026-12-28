import * as THREE from 'three';

let cachedBoothAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function addPart(parent, geo, mat, x, y, z, w, h, d) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
}

function createAwningTex(colorA, colorB) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = colorB;
    ctx.fillRect(0, 0, 256, 128);

    ctx.fillStyle = colorA;
    for (let x = 0; x < 256; x += 32) {
        ctx.fillRect(x, 0, 16, 128);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
}

function createSignTex(label, bgHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 140;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 140);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 492, 120);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 58px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 73);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
}

function getBoothAssets() {
    if (cachedBoothAssets) return cachedBoothAssets;

    const themes = [
        { label: 'ESPRESSO', bg: '#991b1b', stripe: '#fecaca', wall: 0xf8fafc },
        { label: 'BAKERY',   bg: '#1e40af', stripe: '#bfdbfe', wall: 0xe2e8f0 },
        { label: 'GELATO',   bg: '#065f46', stripe: '#a7f3d0', wall: 0xf1f5f9 },
        { label: 'BURGERS',  bg: '#9a3412', stripe: '#fed7aa', wall: 0xe2e8f0 },
        { label: 'JUICE',    bg: '#5b21b6', stripe: '#ddd6fe', wall: 0xf8fafc },
        { label: 'KIOSK',    bg: '#b45309', stripe: '#fef08a', wall: 0xf1f5f9 }
    ];

    const boothThemes = themes.map(t => ({
        wallMat: markShared(new THREE.MeshStandardMaterial({ color: t.wall, roughness: 0.65 })),
        awningMat: markShared(new THREE.MeshStandardMaterial({
            map: createAwningTex(t.bg, t.stripe),
            roughness: 0.72
        })),
        signFaceMat: markShared(new THREE.MeshLambertMaterial({
            map: createSignTex(t.label, t.bg)
        })),
        signEdgeMat: markShared(new THREE.MeshLambertMaterial({ color: t.bg }))
    }));

    cachedBoothAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        boothThemes,
        darkSteelMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.5 })),
        counterMat: markShared(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5, metalness: 0.3 })),
        glassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.2, metalness: 0.5 })),
        interiorMat: markShared(new THREE.MeshLambertMaterial({ color: 0x334155 })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.85 })),
        quarterPadMat: markShared(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.85 })),
        grassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x3f3a36 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };

    return cachedBoothAssets;
}

function addShopBooth(group, colliders, x, z, rotY, theme, a) {
    const bg = new THREE.Group();
    bg.position.set(x, 0, z);
    bg.rotation.y = rotY;
    group.add(bg);

    const w = 7.4, h = 4.2, d = 5.4;
    const fz = d * 0.5;

    // 1. מבנה החנות הבנוי (קירות + מסגרת גג כהה)
    addPart(bg, a.unitBox, theme.wallMat, 0, h * 0.5, 0, w, h, d);
    addPart(bg, a.unitBox, a.darkSteelMat, 0, h + 0.2, 0, w + 0.4, 0.4, d + 0.4);

    // 2. אשנב שירות רחב ודלפק חיצוני בחזית (+Z)
    addPart(bg, a.unitBox, a.darkSteelMat, -0.8, 1.9, fz + 0.04, 3.8, 1.8, 0.14);
    addPart(bg, a.unitBox, a.interiorMat,  -0.8, 1.9, fz + 0.08, 3.5, 1.5, 0.1);
    addPart(bg, a.unitBox, a.counterMat,   -0.8, 1.05, fz + 0.35, 4.1, 0.18, 0.7);

    // 3. דלת כניסה בצד החזית (מוכנה לכניסה עתידית)
    addPart(bg, a.unitBox, a.darkSteelMat, 2.2, 1.35, fz + 0.04, 1.4, 2.7, 0.14);
    addPart(bg, a.unitBox, a.glassMat,     2.2, 1.35, fz + 0.08, 1.15, 2.45, 0.1);

    // 4. סוכך פסים משופע מעל אשנב השירות
    const awning = addPart(bg, a.unitBox, theme.awningMat, -0.8, 3.05, fz + 0.85, 4.4, 0.16, 1.7);
    awning.rotation.x = 0.22;

    // 5. שלט צמוד לקיר מעל הגגון
    const signMats = [
        theme.signEdgeMat, theme.signEdgeMat,
        theme.signEdgeMat, theme.signEdgeMat,
        theme.signFaceMat, theme.signEdgeMat
    ];
    addPart(bg, a.unitBox, signMats, 0, 3.85, fz + 0.07, 5.2, 0.95, 0.14);

    // קוליידר למבנה הדוכן
    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.4) * 0.5, z),
        new THREE.Vector3(swap ? d : w, h + 0.4, swap ? w : d)
    ));
}

function addBoothQuarter(group, colliders, qx, qz, rotY, seed, a) {
    // משטח מרוצף נפרד לכל רבע
    const pad = new THREE.Mesh(a.unitPlane, a.quarterPadMat);
    pad.scale.set(22, 22, 1);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(qx, 0.15, qz);
    group.add(pad);

    // 2 מבני דוכן-חנות מרווחים בכל רבע הפונים החוצה אל המעברים
    const offsets = [
        { ox: -5.2, oz: 2.5, r: 0 },
        { ox:  5.2, oz: -2.5, r: 0 }
    ];

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);

    offsets.forEach((b, i) => {
        const theme = a.boothThemes[(seed + i) % a.boothThemes.length];
        const worldX = qx + b.ox * cos + b.oz * sin;
        const worldZ = qz - b.ox * sin + b.oz * cos;
        addShopBooth(group, colliders, worldX, worldZ, rotY + b.r, theme, a);
    });
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getBoothAssets();

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(63, 63, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.12, bz);
    group.add(plaza);

    const centralLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
    centralLawn.scale.set(11, 11, 1);
    centralLawn.rotation.x = -Math.PI / 2;
    centralLawn.position.set(bx, 0.18, bz);
    group.add(centralLawn);

    // חלוקה ל-4 רבעים נפרדים (כמו הפריסה הקודמת)
    const quarters = [
        { ox: -17.8, oz: -17.8, rotY: 0 },
        { ox:  17.8, oz: -17.8, rotY: 0 },
        { ox: -17.8, oz:  17.8, rotY: Math.PI },
        { ox:  17.8, oz:  17.8, rotY: Math.PI }
    ];

    quarters.forEach((q, qIdx) => {
        const seed = Math.abs(gx * 5 + gz * 7 + idx * 3 + qIdx * 2);
        addBoothQuarter(group, colliders, bx + q.ox, bz + q.oz, q.rotY, seed, a);
    });

    const treeCoords = [[0, -25], [0, 25], [-25, 0], [25, 0]];
    treeCoords.forEach(([lx, lz]) => {
        const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
        trunk.position.set(bx + lx, 1.2, bz + lz);
        const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
        crown.position.set(bx + lx, 3.2, bz + lz);
        group.add(trunk, crown);
    });
}
