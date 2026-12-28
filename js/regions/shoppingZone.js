import * as THREE from 'three';

let cachedShopAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function drawCladding(ctx, claddingType, baseHex, slatHex) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    if (claddingType === 'wood') {
        ctx.fillStyle = slatHex;
        for (let x = 0; x < 256; x += 8) {
            ctx.fillRect(x, 0, 2.5, 256);
        }
    } else if (claddingType === 'dark') {
        ctx.fillStyle = slatHex;
        for (let y = 0; y < 256; y += 32) {
            ctx.fillRect(0, y, 256, 2);
        }
    } else {
        ctx.fillStyle = slatHex;
        for (let y = 0; y < 256; y += 64) {
            ctx.fillRect(0, y, 256, 1.5);
        }
    }
}

function drawGlassPane(ctx, x, y, w, h, frameHex, glowHex, isGround) {
    ctx.fillStyle = frameHex;
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);

    const grad = ctx.createLinearGradient(x, y, x, y + h);
    if (isGround) {
        grad.addColorStop(0, '#27303f');
        grad.addColorStop(0.5, glowHex);
        grad.addColorStop(1, '#78350f');
    } else {
        grad.addColorStop(0, '#1e293b');
        grad.addColorStop(1, '#334155');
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

function createFacadeTex(theme, layout) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    drawCladding(ctx, theme.cladding, theme.wall, theme.slat);

    // פס הפרדה כהה בין הקומה הראשונה לשנייה
    ctx.fillStyle = theme.frame;
    ctx.fillRect(0, 124, 256, 8);

    if (layout === 'doorFront') {
        [34, 146].forEach(wx => drawGlassPane(ctx, wx, 26, 76, 74, theme.frame, theme.glow, false));
    } else if (layout === 'one') {
        drawGlassPane(ctx, 74, 26, 108, 74, theme.frame, theme.glow, false);
        drawGlassPane(ctx, 68, 152, 120, 90, theme.frame, theme.glow, true);
    } else if (layout === 'two') {
        [26, 140].forEach(wx => {
            drawGlassPane(ctx, wx, 26, 90, 74, theme.frame, theme.glow, false);
            drawGlassPane(ctx, wx, 152, 90, 90, theme.frame, theme.glow, true);
        });
    } else if (layout === 'three') {
        [16, 98, 180].forEach(wx => {
            drawGlassPane(ctx, wx, 26, 60, 74, theme.frame, theme.glow, false);
            drawGlassPane(ctx, wx, 152, 60, 90, theme.frame, theme.glow, true);
        });
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    // אותם גוונים חמים ומאופקים: אבן בהירה, פסי עץ חמים, וחנות כהה
    const themes = [
        { cladding: 'stone', wall: '#e6dfd5', slat: 'rgba(30,41,59,0.12)', frame: '#1e293b', glow: '#fde68a' },
        { cladding: 'wood',  wall: '#8c5e3c', slat: 'rgba(38,22,12,0.38)', frame: '#1c1917', glow: '#fed7aa' },
        { cladding: 'dark',  wall: '#272b33', slat: 'rgba(15,23,42,0.45)', frame: '#0f172a', glow: '#fde68a' },
        { cladding: 'stone', wall: '#d6cfc4', slat: 'rgba(41,37,36,0.14)', frame: '#292524', glow: '#fef08a' }
    ];

    const layouts = ['none', 'one', 'two', 'three', 'doorFront'];
    const themeSets = themes.map(t => {
        const byLayout = {};
        layouts.forEach(l => {
            byLayout[l] = markShared(new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: createFacadeTex(t, l),
                roughness: 0.48,
                metalness: 0.15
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
        stoneFacadeMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })),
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
    const sidePool = ['none', 'one', 'none', 'two', 'none', 'three'];
    const s = Math.abs(Math.floor(seed));
    const rightMat = theme[sidePool[s % sidePool.length]];
    const leftMat  = theme[sidePool[(s + 2) % sidePool.length]];
    const backMat  = theme[sidePool[(s + 4) % sidePool.length]];
    const frontMat = hasFrontDoor ? theme.doorFront : theme[sidePool[(s + 1) % sidePool.length]];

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
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 3.85, fz + 1.0, Math.min(w * 0.48, 7.0), 0.22, 2.0);
}

function addRetailPavilion(group, colliders, x, z, rotY, variant, theme, seed, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    let w = 16, h = 10, d = 14, maxH = h;

    if (variant === 0) {
        w = 17; h = 9.2; d = 14.5; maxH = 13.5;
        addPart(sg, a.unitBox, buildMixedBoxMats(theme, seed, true), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.3, 0, w + 0.5, 0.6, d + 0.5);
        addPart(sg, a.unitBox, theme.none, 0, h + 2.3, -1.0, w - 4.5, 3.6, d - 3.5);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 4.3, -1.0, w - 4.0, 0.45, d - 3.0);
        addStoreEntrance(sg, w, d, a);
    } else if (variant === 1) {
        w = 16; h = 11.0; d = 15; maxH = 12.2;
        addPart(sg, a.unitBox, buildMixedBoxMats(theme, seed, true), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
        addPart(sg, a.unitBox, a.darkSteelMat, 0, h + 1.1, 0, w - 3.5, 0.9, d - 3.5);
        addStoreEntrance(sg, w, d, a);
    } else if (variant === 2) {
        w = 17; h = 12.0; d = 14.5; maxH = h;
        addPart(sg, a.unitBox, buildMixedBoxMats(theme, seed, true), -2.2, h * 0.5, 0, 11.5, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, -2.2, h + 0.35, 0, 12.0, 0.7, d + 0.5);
        addPart(sg, a.unitBox, theme.none, 5.8, 4.0, 0.5, 4.8, 8.0, 12.0);
        addPart(sg, a.unitBox, a.darkSteelMat, 5.8, 8.25, 0.5, 5.2, 0.45, 12.4);
        addStoreEntrance(sg, 11.5, d, a);
    } else {
        w = 15.5; h = 10.0; d = 14.5; maxH = h;
        addPart(sg, a.unitBox, buildMixedBoxMats(theme, seed, true), 0, h * 0.5, 0, w, h, d);
        addPart(sg, a.unitBox, a.stoneFacadeMat, 0, h + 0.35, 0, w + 0.5, 0.7, d + 0.5);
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
        { ox: -17.8, oz: -17.8, rotY: 0 },
        { ox:  17.8, oz: -17.8, rotY: 0 },
        { ox: -17.8, oz:  17.8, rotY: Math.PI },
        { ox:  17.8, oz:  17.8, rotY: Math.PI }
    ];

    pavilions.forEach((p, sIdx) => {
        const seed = Math.abs(gx * 5 + gz * 7 + idx * 3 + sIdx);
        const variant = seed % 4;
        const theme = a.themeSets[(Math.abs(gx * 2 + gz) + sIdx) % a.themeSets.length];
        addRetailPavilion(group, colliders, bx + p.ox, bz + p.oz, p.rotY, variant, theme, seed, a);
    });

    [[0, -24], [0, 24], [-24, 0], [24, 0]].forEach(([lx, lz]) => {
        const trunk = new THREE.Mesh(a.trunkGeo, a.treeTrunkMat);
        trunk.position.set(bx + lx, 1.2, bz + lz);
        const crown = new THREE.Mesh(a.crownGeo, a.treeCrownMat);
        crown.position.set(bx + lx, 3.2, bz + lz);
        group.add(trunk, crown);
    });
}
