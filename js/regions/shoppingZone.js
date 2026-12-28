import * as THREE from 'three';

let cachedMarketAssets = null;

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

function createAwningTex(bgHex, stripeHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 128);

    ctx.fillStyle = stripeHex;
    for (let x = 0; x < 256; x += 32) {
        ctx.fillRect(x, 0, 14, 128);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
}

function createSignTex(label, bgHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 160);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 488, 136);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 84);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
}

function getMarketAssets() {
    if (cachedMarketAssets) return cachedMarketAssets;

    const stallThemes = [
        { label: 'SPICES',  bg: '#991b1b', stripe: '#fca5a5' },
        { label: 'BAKERY',  bg: '#9a3412', stripe: '#fdba74' },
        { label: 'PRODUCE', bg: '#065f46', stripe: '#6ee7b7' },
        { label: 'COFFEE',  bg: '#1e3a8a', stripe: '#93c5fd' },
        { label: 'CRAFT',   bg: '#5b21b6', stripe: '#c4b5fd' },
        { label: 'OLIVES',  bg: '#3f6212', stripe: '#bef264' }
    ];

    const awnings = stallThemes.map(t =>
        markShared(new THREE.MeshStandardMaterial({
            map: createAwningTex(t.bg, t.stripe),
            roughness: 0.75,
            metalness: 0.05
        }))
    );

    const signs = stallThemes.map(t =>
        markShared(new THREE.MeshLambertMaterial({
            map: createSignTex(t.label, t.bg)
        }))
    );

    cachedMarketAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        stoneWallMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe7e0d5, roughness: 0.85 })),
        darkFrameMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.55, metalness: 0.35 })),
        pergolaWoodMat: markShared(new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.85 })),
        counterMat: markShared(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.7 })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.88 })),
        grassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x3f3a36 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true })),
        awnings,
        signs
    };

    return cachedMarketAssets;
}

function addBazaarWing(group, colliders, x, z, rotY, length, depth, themeIdx, a) {
    const wg = new THREE.Group();
    wg.position.set(x, 0, z);
    wg.rotation.y = rotY;
    group.add(wg);

    const wallH = 5.4;
    const awningMat = a.awnings[themeIdx % a.awnings.length];
    const signMat = a.signs[themeIdx % a.signs.length];

    // גוף האגף האחורי והקירות
    addPart(wg, a.unitBox, a.stoneWallMat, 0, wallH * 0.5, -depth * 0.2, length, wallH, depth * 0.6);
    addPart(wg, a.unitBox, a.darkFrameMat, 0, wallH + 0.25, -depth * 0.2, length + 0.4, 0.5, depth * 0.68);

    // סוכך ודוכנים הפונים אל הרחבה המרכזית
    const awning = addPart(wg, a.unitBox, awningMat, 0, 3.65, depth * 0.32, length - 1.2, 0.35, depth * 0.55);
    awning.rotation.x = 0.16;

    // שלט חזית משולב בקורה (לא מרחף)
    const signMats = [
        a.darkFrameMat, a.darkFrameMat,
        a.darkFrameMat, a.darkFrameMat,
        signMat, a.darkFrameMat
    ];
    addPart(wg, a.unitBox, signMats, 0, 4.55, depth * 0.15, Math.min(length * 0.52, 9.5), 1.35, 0.25);

    // עמודי תמיכה לסוכך ודוכני מכירה נמוכים
    const postCount = 4;
    for (let i = 0; i < postCount; i++) {
        const t = postCount === 1 ? 0 : (i / (postCount - 1)) - 0.5;
        const px = t * (length - 2.4);
        addPart(wg, a.unitBox, a.darkFrameMat, px, 1.8, depth * 0.55, 0.28, 3.6, 0.28);
        addPart(wg, a.unitBox, a.counterMat, px, 0.65, depth * 0.42, (length / postCount) - 1.4, 1.3, 1.3);
    }

    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (wallH + 0.5) * 0.5, z),
        new THREE.Vector3(swap ? depth : length, wallH + 0.5, swap ? length : depth)
    ));
}

function addPergolaConnector(group, x, z, rotY, span, a) {
    const pg = new THREE.Group();
    pg.position.set(x, 0, z);
    pg.rotation.y = rotY;
    group.add(pg);

    const beamY = 5.1;
    addPart(pg, a.unitBox, a.pergolaWoodMat, 0, beamY, 0, span, 0.32, 3.2);

    const slats = 7;
    for (let i = 0; i < slats; i++) {
        const sx = ((i / (slats - 1)) - 0.5) * (span - 0.8);
        addPart(pg, a.unitBox, a.darkFrameMat, sx, beamY + 0.22, 0, 0.22, 0.24, 3.6);
    }
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getMarketAssets();

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(63, 63, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.12, bz);
    group.add(plaza);

    const centralLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
    centralLawn.scale.set(12, 12, 1);
    centralLawn.rotation.x = -Math.PI / 2;
    centralLawn.position.set(bx, 0.18, bz);
    group.add(centralLawn);

    const baseSeed = Math.abs(gx * 5 + gz * 7 + idx * 3);

    // 4 אגפי שוק מקורה סביב הרחבה (פונים פנימה)
    addBazaarWing(group, colliders, bx,       bz - 21.5, 0,               28, 7.2, baseSeed,     a);
    addBazaarWing(group, colliders, bx,       bz + 21.5, Math.PI,         28, 7.2, baseSeed + 1, a);
    addBazaarWing(group, colliders, bx - 21.5, bz,       Math.PI / 2,     28, 7.2, baseSeed + 2, a);
    addBazaarWing(group, colliders, bx + 21.5, bz,       -Math.PI / 2,    28, 7.2, baseSeed + 3, a);

    // פרגולות הצללה שמחברות בין הפינות
    addPergolaConnector(group, bx - 18.5, bz - 18.5, Math.PI / 4,      10.5, a);
    addPergolaConnector(group, bx + 18.5, bz - 18.5, -Math.PI / 4,     10.5, a);
    addPergolaConnector(group, bx - 18.5, bz + 18.5, -Math.PI / 4,     10.5, a);
    addPergolaConnector(group, bx + 18.5, bz + 18.5, Math.PI / 4,      10.5, a);

    const treeCoords = [[0, -27], [0, 27], [-27, 0], [27, 0]];
    treeCoords.forEach(([lx, lz]) => {
        const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
        trunk.position.set(bx + lx, 1.2, bz + lz);
        const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
        crown.position.set(bx + lx, 3.2, bz + lz);
        group.add(trunk, crown);
    });
}
