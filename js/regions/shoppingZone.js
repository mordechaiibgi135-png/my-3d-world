import * as THREE from 'three';

let cachedShopAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function drawGlassPane(ctx, x, y, w, h, frameHex, glowHex, isGround) {
    ctx.fillStyle = frameHex;
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);

    const grad = ctx.createLinearGradient(x, y, x, y + h);
    if (isGround) {
        grad.addColorStop(0, '#334155');
        grad.addColorStop(0.48, glowHex);
        grad.addColorStop(1, '#78350f');
    } else {
        grad.addColorStop(0, '#1e293b');
        grad.addColorStop(0.6, '#334155');
        grad.addColorStop(1, '#475569');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.12, y);
    ctx.lineTo(x + w * 0.42, y);
    ctx.lineTo(x + w * 0.2, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
}

function createFacadeTex(wallHex, frameHex, glowHex, layout) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = frameHex;
    ctx.fillRect(0, 124, 256, 8);

    if (layout === 'doorFront') {
        // חזית הדלת: קומת קרקע נקייה מחלונות, ובקומה העליונה 2 חלונות רגועים
        [32, 148].forEach(wx => drawGlassPane(ctx, wx, 26, 76, 74, frameHex, glowHex, false));
    } else if (layout === 'one') {
        drawGlassPane(ctx, 74, 26, 108, 74, frameHex, glowHex, false);
        drawGlassPane(ctx, 68, 152, 120, 90, frameHex, glowHex, true);
    } else if (layout === 'two') {
        [24, 142].forEach(wx => {
            drawGlassPane(ctx, wx, 26, 90, 74, frameHex, glowHex, false);
            drawGlassPane(ctx, wx, 152, 90, 90, frameHex, glowHex, true);
        });
    } else if (layout === 'three') {
        [16, 98, 180].forEach(wx => {
            drawGlassPane(ctx, wx, 26, 60, 74, frameHex, glowHex, false);
            drawGlassPane(ctx, wx, 152, 60, 90, frameHex, glowHex, true);
        });
    }
    // אם layout === 'none' — הקיר נשאר חלק ונקי לחלוטין

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const themes = [
        { wall: '#e7e2d8', frame: '#1e293b', glow: '#fde68a' },
        { wall: '#cbd5e1', frame: '#0f172a', glow: '#e0f2fe' },
        { wall: '#d6cfc2', frame: '#292524', glow: '#fed7aa' },
        { wall: '#94a3b8', frame: '#1e293b', glow: '#fef08a' }
    ];

    const layouts = ['none', 'one', 'two', 'three', 'doorFront'];
    const themeSets = themes.map(t => {
        const byLayout = {};
        layouts.forEach(l => {
            byLayout[l] = markShared(new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: createFacadeTex(t.wall, t.frame, t.glow, l),
                roughness: 0.4,
                metalness: 0.2
            }));
        });
        return byLayout;
    });

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        themeSets,
        stoneFacadeMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.15 })),
        darkSteelMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.5 })),
        doorGlowMat: markShared(new THREE.MeshBasicMaterial({ color: 0xfef3c7 })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })),
        grassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedShopAssets;
}

function buildMixedBoxMats(theme, seed, hasFrontDoor) {
    const sidePool = ['none', 'one', 'two', 'three'];
    const s = Math.abs(Math.floor(seed));
    const rightMat = theme[sidePool[s % 4]];
    const leftMat  = theme[sidePool[(s + 1) % 4]];
    const backMat  = theme[sidePool[(s + 2) % 4]];
    const frontMat = hasFrontDoor ? theme.doorFront : theme[sidePool[(s + 3) % 4]];

    // סדר פאות ב-BoxGeometry: +X, -X, +Y, -Y, +Z (חזית הדלת), -Z (גב)
    return [rightMat, leftMat, theme.none, theme.none, frontMat, backMat];
}

function addPart(parent, geo, mat, x, y, z, w, h, d) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
}

function addStoreEntrance(sg, w, d, a) {
    const fz = d * 0.5;
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 1.8, fz + 0.12, 3.6, 3.6, 0.24);
    addPart(sg, a.unitBox, a.doorGlowMat, 0, 1.7, fz + 0.26, 3.0, 3.2, 0.08);
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 1.7, fz + 0.33, 0.14, 3.2, 0.06);
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 3.85, fz + 1.0, Math.min(w * 0.5, 7.5), 0.22, 2.0);
}

function addRetailPavilion(group, colliders, x, z, rotY, variant, theme, seed, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    let w = 17, h = 11, d = 15, maxH = h;

    if (variant === 0) {
        w = 18; h = 9.5; d = 15; maxH = 14.2;
        addPart(sg, a.unitBox, buildMixedBoxMats(theme, seed, true), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.3, 0, w + 0.6, 0.6, d + 0.6);
        addPart(sg, a.unitBox, buildMixedBoxMats(theme, seed + 2, false), 0, h + 2.6, -1.0, w - 4.5, 4.0, d - 3.5);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 4.85, -1.0, w - 4.0, 0.5, d - 3.0);
        addStoreEntrance(sg, w, d, a);
    } else if (variant === 1) {
        w = 17; h = 12.0; d = 16; maxH = 13.5;
        addPart(sg, a.unitBox, buildMixedBoxMats(theme, seed, true), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.35, 0, w + 0.6, 0.7, d + 0.6);
        addPart(sg, a.unitBox, a.darkSteelMat, 0, h + 1.2, 0, w - 3.5, 1.0, d - 3.5);
        addStoreEntrance(sg, w, d, a);
    } else if (variant === 2) {
        w = 18; h = 13.0; d = 15; maxH = h;
        addPart(sg, a.unitBox, buildMixedBoxMats(theme, seed, true), -2.5, h * 0.5, 0, 12.0, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, -2.5, h + 0.35, 0, 12.6, 0.7, d + 0.6);
        addPart(sg, a.unitBox, buildMixedBoxMats(theme, seed + 1, false), 6.2, 4.2, 0.5, 5.4, 8.4, 12.5);
        addPart(sg, a.unitBox, a.darkSteelMat, 6.2, 8.65, 0.5, 5.8, 0.5, 12.9);
        addStoreEntrance(sg, 12.0, d, a);
    } else {
        w = 16; h = 10.5; d = 15; maxH = h;
        addPart(sg, a.unitBox, buildMixedBoxMats(theme, seed, true), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.4, 0, w + 0.6, 0.8, d + 0.6);
        addStoreEntrance(sg, w, d, a);
    }

    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, maxH * 0.5, z),
        new THREE.Vector3(swap ? d : w, maxH, swap ? w : d)
    ));
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(63, 63, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.12, bz);
    group.add(plaza);

    const centralLawn = new THREE.Mesh(a.unitPlane, a.grassMat);
    centralLawn.scale.set(13, 13, 1);
    centralLawn.rotation.x = -Math.PI / 2;
    centralLawn.position.set(bx, 0.18, bz);
    group.add(centralLawn);

    const pavilions = [
        { ox: -17.5, oz: -17.5, rotY: 0 },
        { ox:  17.5, oz: -17.5, rotY: 0 },
        { ox: -17.5, oz:  17.5, rotY: Math.PI },
        { ox:  17.5, oz:  17.5, rotY: Math.PI }
    ];

    pavilions.forEach((p, sIdx) => {
        const seed = Math.abs(gx * 5 + gz * 7 + idx * 3 + sIdx);
        const variant = seed % 4;
        const theme = a.themeSets[(Math.abs(gx * 2 + gz) + sIdx) % a.themeSets.length];
        addRetailPavilion(group, colliders, bx + p.ox, bz + p.oz, p.rotY, variant, theme, seed, a);
    });

    [[0, -24], [0, 24], [-24, 0], [24, 0], [-4.5, -4.5], [4.5, 4.5]].forEach(([lx, lz]) => {
        const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
        trunk.position.set(bx + lx, 1.2, bz + lz);
        const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
        crown.position.set(bx + lx, 3.2, bz + lz);
        group.add(trunk, crown);
    });
}
