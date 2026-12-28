import * as THREE from 'three';

let cachedShopAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function drawMatchingWindow(ctx, x, y, w, h, frameHex) {
    ctx.fillStyle = frameHex;
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);

    // אותו גוון זכוכית מעושנת אלגנטית כמו הדלת (לא לבן זוהר)
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(0.5, '#2c3e50');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // פס הפרדה דק במרכז החלון, תואם לפס של הדלת
    ctx.fillStyle = frameHex;
    ctx.fillRect(x + w * 0.5 - 1.5, y, 3, h);

    // השתקפות זכוכית עדינה
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.12, y);
    ctx.lineTo(x + w * 0.38, y);
    ctx.lineTo(x + w * 0.18, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
}

function createCladdingTex(theme, winCount) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = theme.wall;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = theme.slat;
    if (theme.cladding === 'slats') {
        for (let x = 0; x < 256; x += 8) ctx.fillRect(x, 0, 2.5, 256);
    } else if (theme.cladding === 'dark') {
        for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 2);
    } else {
        for (let y = 0; y < 256; y += 64) ctx.fillRect(0, y, 256, 1.5);
    }

    ctx.fillStyle = theme.frame;
    ctx.fillRect(0, 124, 256, 8);

    // חלונות בקומת הקרקע באותו סגנון ופרופורציה כמו הדלת
    if (winCount === 1) {
        drawMatchingWindow(ctx, 88, 146, 80, 96, theme.frame);
    } else if (winCount === 2) {
        [34, 148].forEach(wx => drawMatchingWindow(ctx, wx, 146, 74, 96, theme.frame));
    } else if (winCount === 3) {
        [18, 98, 178].forEach(wx => drawMatchingWindow(ctx, wx, 146, 60, 96, theme.frame));
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const themes = [
        { cladding: 'stone', wall: '#e2e8f0', slat: 'rgba(30,41,59,0.12)', frame: '#1e293b' },
        { cladding: 'slats', wall: '#cbd5e1', slat: 'rgba(15,23,42,0.22)', frame: '#1e293b' },
        { cladding: 'dark',  wall: '#272b33', slat: 'rgba(15,23,42,0.45)', frame: '#0f172a' },
        { cladding: 'stone', wall: '#d8dee6', slat: 'rgba(30,41,59,0.14)', frame: '#334155' }
    ];

    const themeSets = themes.map(t => ({
        w0: markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, map: createCladdingTex(t, 0), roughness: 0.5, metalness: 0.15 })),
        w1: markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, map: createCladdingTex(t, 1), roughness: 0.5, metalness: 0.15 })),
        w2: markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, map: createCladdingTex(t, 2), roughness: 0.5, metalness: 0.15 })),
        w3: markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, map: createCladdingTex(t, 3), roughness: 0.5, metalness: 0.15 }))
    }));

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        themeSets,
        stoneFacadeMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })),
        darkSteelMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.5 })),
        doorGlassMat: markShared(new THREE.MeshStandardMaterial({
            color: 0x2c3e50, roughness: 0.18, metalness: 0.65
        })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })),
        grassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x3f3a36 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedShopAssets;
}

function buildMixedBoxMats(theme, seed, hasFrontDoor) {
    const pool = [theme.w0, theme.w1, theme.w0, theme.w2, theme.w0, theme.w3];
    const s = Math.abs(Math.floor(seed));
    const rightMat = pool[s % pool.length];
    const leftMat  = pool[(s + 2) % pool.length];
    const backMat  = pool[(s + 4) % pool.length];
    const frontMat = hasFrontDoor ? theme.w0 : pool[(s + 1) % pool.length];
    return [rightMat, leftMat, theme.w0, theme.w0, frontMat, backMat];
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
    // דלת זכוכית מעושנת אלגנטית (גובה מסגרת 3.4) + גגון שנוגע בדיוק בראש המסגרת
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 1.7, fz + 0.12, 3.6, 3.4, 0.24);
    addPart(sg, a.unitBox, a.doorGlassMat, 0, 1.65, fz + 0.26, 3.1, 3.1, 0.08);
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 1.65, fz + 0.33, 0.14, 3.1, 0.06);
    addPart(sg, a.unitBox, a.darkSteelMat, 0, 3.48, fz + 1.0, Math.min(w * 0.48, 7.0), 0.22, 2.0);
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
        addPart(sg, a.unitBox, theme.w0, 0, h + 2.3, -1.0, w - 4.5, 3.6, d - 3.5);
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
        addPart(sg, a.unitBox, theme.w0, 5.8, 4.0, 0.5, 4.8, 8.0, 12.0);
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
