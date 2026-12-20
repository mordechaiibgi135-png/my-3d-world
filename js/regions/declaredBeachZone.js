import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedDeclaredAssets = null;

function createBrightDeclaredSandTextures() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    const b = document.createElement('canvas');
    b.width = size; b.height = size;
    const bCtx = b.getContext('2d');

    // בסיס חול בהיר-קרמי מובחן מהחוף הרגיל
    ctx.fillStyle = '#f8f1da';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // כתמי חול רכים וטבעיים (כמו בחוף הרגיל)
    for (let i = 0; i < 16; i++) {
        const px = (i * 103) % size;
        const py = (i * 157) % size;
        const rad = 75 + (i % 4) * 30;
        const grad = ctx.createRadialGradient(px, py, 10, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(226, 212, 174, 0.26)' : 'rgba(255, 255, 250, 0.35)');
        grad.addColorStop(1, 'rgba(248, 241, 218, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    }

    // גלי חול עדינים וטבעיים זהים לחוף הרגיל!
    for (let y = 0; y < size; y += 28) {
        ctx.beginPath();
        bCtx.beginPath();
        for (let x = 0; x <= size; x += 8) {
            const waveY = y + Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 3.2;
            if (x === 0) { ctx.moveTo(x, waveY); bCtx.moveTo(x, waveY); }
            else { ctx.lineTo(x, waveY); bCtx.lineTo(x, waveY); }
        }
        ctx.strokeStyle = 'rgba(205, 190, 148, 0.18)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        bCtx.strokeStyle = '#6c6c6c';
        bCtx.lineWidth = 3;
        bCtx.stroke();

        ctx.beginPath();
        for (let x = 0; x <= size; x += 8) {
            const waveY = y - 2.0 + Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 3.2;
            if (x === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
        }
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
    }

    // 4,200 גרגירי חול זהים לחוף הרגיל
    for (let i = 0; i < 4200; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 60 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 60 + size) % size;
        const t = i % 6;
        if (t === 0) ctx.fillStyle = 'rgba(192, 176, 134, 0.42)';
        else if (t === 1) ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        else ctx.fillStyle = 'rgba(228, 216, 180, 0.35)';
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


function createBeachBuildingTex(accentHex, isShop = false) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = '#eef2f6';
    for (let y = 0; y < 256; y += 16) ctx.fillRect(0, y, 512, 2);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 208, 512, 48);

    const drawTexturedGlass = (wx, wy, ww, wh, showDisplay) => {
        ctx.fillStyle = '#475569';
        ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        ctx.fillStyle = '#254466';
        ctx.fillRect(wx, wy, ww, wh);

        if (showDisplay) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
            ctx.fillRect(wx + 12, wy + 34, ww - 24, 3);
            ctx.fillRect(wx + 12, wy + 74, ww - 24, 3);

            const itemColors = ['rgba(56,189,248,0.35)', 'rgba(251,191,36,0.35)', 'rgba(244,114,182,0.32)', 'rgba(52,211,153,0.35)'];
            for (let ix = wx + 22; ix < wx + ww - 26; ix += 34) {
                ctx.fillStyle = itemColors[(ix / 34 | 0) % itemColors.length];
                ctx.fillRect(ix, wy + 18, 18, 14);
                ctx.beginPath();
                ctx.arc(ix + 9, wy + 62, 8, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
        ctx.beginPath();
        ctx.moveTo(wx, wy); ctx.lineTo(wx + ww * 0.48, wy);
        ctx.lineTo(wx + ww * 0.16, wy + wh); ctx.lineTo(wx, wy + wh);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = '#475569';
        ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
    };

    if (isShop) {
        drawTexturedGlass(44, 58, 250, 118, true);
        drawTexturedGlass(344, 58, 116, 198, false);
    } else {
        drawTexturedGlass(38, 62, 136, 98, false);
        drawTexturedGlass(338, 62, 136, 98, false);
        drawTexturedGlass(212, 62, 88, 194, false);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createWoodDeckTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#b08968';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#7f5539';
    for (let y = 0; y < 128; y += 16) ctx.fillRect(0, y, 128, 2);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
}

function getDeclaredAssets() {
    if (cachedDeclaredAssets) return cachedDeclaredAssets;

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const { mapTex, bumpTex } = createBrightDeclaredSandTextures();
    const sandMat = new THREE.MeshStandardMaterial({
        map: mapTex, bumpMap: bumpTex, bumpScale: 0.25, roughness: 0.94
    });

    const deckMat = new THREE.MeshStandardMaterial({ map: createWoodDeckTex(), roughness: 0.85 });
    const hqWallMat = new THREE.MeshStandardMaterial({ map: createBeachBuildingTex('#0284c7', false), roughness: 0.55 });
    const shopWallMat1 = new THREE.MeshStandardMaterial({ map: createBeachBuildingTex('#0d9488', true), roughness: 0.55 });
    const shopWallMat2 = new THREE.MeshStandardMaterial({ map: createBeachBuildingTex('#f59e0b', true), roughness: 0.55 });

    const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.88 });
    const woodLightMat = new THREE.MeshStandardMaterial({ color: 0xb08d6c, roughness: 0.8 });
    const fenceWoodMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.85 });
    const cabinWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const cabinBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 });
    const cabinTealMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.5 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    const umbrellaGeo = new THREE.ConeGeometry(2.75, 0.95, 8, 1, true);
    const umbrellaMats = [
        new THREE.MeshStandardMaterial({ color: 0x0284c7, side: THREE.DoubleSide, roughness: 0.65, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, roughness: 0.65, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0x0d9488, side: THREE.DoubleSide, roughness: 0.65, flatShading: true })
    ];
    const towelMats = [
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.85 })
    ];

    const floatGeo = new THREE.TorusGeometry(1.05, 0.36, 12, 20);
    const floatStripeGeo = new THREE.TorusGeometry(1.07, 0.37, 10, 12, Math.PI * 0.45);
    const surfBoardGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.12, 12);
    const surfMats = [
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.25 }),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.25 }),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25 })
    ];

    const palmSegGeo = new THREE.CylinderGeometry(0.26, 0.38, 1.55, 9);
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.72, side: THREE.DoubleSide });
    const palmLeafLightMat = new THREE.MeshStandardMaterial({ color: 0x3d9140, roughness: 0.72, side: THREE.DoubleSide });

    cachedDeclaredAssets = {
        unitBox, unitPlane, sandMat, deckMat, hqWallMat, shopWallMat1, shopWallMat2,
        woodDarkMat, woodLightMat, fenceWoodMat, cabinWhiteMat, cabinBlueMat, cabinTealMat, redMat, yellowMat, lampGlowMat,
        umbrellaGeo, umbrellaMats, towelMats, floatGeo, floatStripeGeo, surfBoardGeo, surfMats,
        palmSegGeo, palmLeafMat, palmLeafLightMat
    };
    return cachedDeclaredAssets;
}
function getDeclaredSeaAngle(gx, gz) {
    const isSea = (r) => r === 'sea' || r === 'seaport';
    for (let dist = 1; dist <= 3; dist++) {
        if (isSea(MapData.getRegionAt(gx, gz + dist))) return 0;
        if (isSea(MapData.getRegionAt(gx, gz - dist))) return Math.PI;
        if (isSea(MapData.getRegionAt(gx + dist, gz))) return Math.PI / 2;
        if (isSea(MapData.getRegionAt(gx - dist, gz))) return -Math.PI / 2;
    }
    return -Math.PI / 2;
}

function addDeclaredPalmWithDeck(parent, x, z, scale, rotY, a) {
    const planter = new THREE.Mesh(a.unitBox, a.deckMat);
    planter.scale.set(2.5, 0.34, 2.5);
    planter.position.set(x, 0.17, z);
    parent.add(planter);

    const g = new THREE.Group();
    g.position.set(x, 0.25, z); g.scale.set(scale, scale, scale); g.rotation.y = rotY;
    let curY = 0, curX = 0;
    for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(a.palmSegGeo, a.woodDarkMat);
        const s = 1 - i * 0.05; seg.scale.set(s, 1, s);
        const tilt = (i + 1) * 0.045; seg.rotation.z = -tilt;
        curX += Math.sin(tilt) * 1.4; curY += Math.cos(tilt) * 1.4;
        seg.position.set(curX, curY - 0.65, 0);
        g.add(seg);
    }
    for (let f = 0; f < 10; f++) {
        const isUpper = f < 5;
        const ang = ((f % 5) / 5) * Math.PI * 2 + (isUpper ? 0.5 : 0);
        const fg = new THREE.Group(); fg.position.set(curX, curY + 0.15, 0); fg.rotation.y = ang;
        const inner = new THREE.Mesh(a.unitBox, isUpper ? a.palmLeafLightMat : a.palmLeafMat);
        inner.scale.set(0.95, 0.07, 2.3); inner.position.set(0, 0.35, 1.1); inner.rotation.x = -0.25;
        const outer = new THREE.Mesh(a.unitBox, isUpper ? a.palmLeafMat : a.palmLeafLightMat);
        outer.scale.set(0.68, 0.06, 2.1); outer.position.set(0, -0.1, 2.9); outer.rotation.x = 0.38;
        fg.add(inner, outer); g.add(fg);
    }
    parent.add(g);
}

// משבצת הנהלת החוף (קומפקטית) + פרגולה מוקטנת עם 2 קורות אורך תומכות מעל ספסלים ומנורות + שורת דקלים
function addManagementAndPergolaSlot(group, colliders, bx, bz, rotY, a) {
    const g = new THREE.Group();
    g.position.set(bx, 0, bz); g.rotation.y = rotY;

    const deck = new THREE.Mesh(a.unitBox, a.deckMat);
    deck.scale.set(19, 0.28, 9.5); deck.position.set(0, 0.14, -14);
    const body = new THREE.Mesh(a.unitBox, a.hqWallMat);
    body.scale.set(16.5, 4.0, 7.0); body.position.set(0, 2.25, -14.5);
    const roof = new THREE.Mesh(a.unitBox, a.cabinBlueMat);
    roof.scale.set(17.8, 0.38, 8.2); roof.position.set(0, 4.42, -14.5);
    g.add(deck, body, roof);

    // פרגולה מוקטנת וקומפקטית בצד שמאל (5.8 x 15 מטר, גובה 3.1 מטר)
    const px = -12.5;
    const pergolaDeck = new THREE.Mesh(a.unitBox, a.deckMat);
    pergolaDeck.scale.set(5.8, 0.22, 15.0); pergolaDeck.position.set(px, 0.11, 5.0);
    g.add(pergolaDeck);

    // 4 עמודים + 2 קורות אורך תומכות ראשיות
    [-2.35, 2.35].forEach(ox => {
        [-1.5, 11.5].forEach(pz => {
            const post = new THREE.Mesh(a.unitBox, a.woodDarkMat);
            post.scale.set(0.28, 3.0, 0.28); post.position.set(px + ox, 1.6, pz);
            g.add(post);
        });
        const supportBeam = new THREE.Mesh(a.unitBox, a.woodDarkMat);
        supportBeam.scale.set(0.28, 0.26, 14.4);
        supportBeam.position.set(px + ox, 3.15, 5.0);
        g.add(supportBeam);
    });

    // קורות הצללה רוחביות שיושבות על שתי קורות האורך התומכות
    for (let rz = -1.8; rz <= 11.8; rz += 1.35) {
        const rafter = new THREE.Mesh(a.unitBox, a.woodLightMat);
        rafter.scale.set(5.6, 0.16, 0.18); rafter.position.set(px, 3.36, rz);
        g.add(rafter);
    }

    // 2 ספסלים מיושרים + מנורת תאורה מעל כל ספסל
    [1.5, 8.5].forEach(sz => {
        const seat = new THREE.Mesh(a.unitBox, a.woodLightMat);
        seat.scale.set(1.9, 0.14, 3.8); seat.position.set(px, 0.68, sz);
        const back = new THREE.Mesh(a.unitBox, a.woodLightMat);
        back.scale.set(0.14, 0.65, 3.8); back.position.set(px - 0.82, 1.05, sz);
        const leg1 = new THREE.Mesh(a.unitBox, a.woodDarkMat);
        leg1.scale.set(1.6, 0.55, 0.2); leg1.position.set(px, 0.4, sz - 1.45);
        const leg2 = leg1.clone(); leg2.position.set(px, 0.4, sz + 1.45);

        const cord = new THREE.Mesh(a.unitBox, a.woodDarkMat);
        cord.scale.set(0.07, 0.5, 0.07); cord.position.set(px, 2.95, sz);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), a.lampGlowMat);
        lamp.position.set(px, 2.62, sz);

        g.add(seat, back, leg1, leg2, cord, lamp);
    });

    // שורת 3 עצי דקל מיושרים בצד ימין
    [-1.5, 5.0, 11.5].forEach((dz, i) => {
        addDeclaredPalmWithDeck(g, 12.5, dz, 0.56 + (i % 2) * 0.06, i * 1.5, a);
    });

    group.add(g);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx, 2.2, bz - 14), new THREE.Vector3(18, 4.5, 8.5)));
}
function addSimpleSunSet(parent, x, z, colorIdx, a) {
    const mat = a.umbrellaMats[colorIdx % a.umbrellaMats.length];
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 8), a.woodLightMat);
    pole.position.set(x, 1.6, z);
    const canopy = new THREE.Mesh(a.umbrellaGeo, mat);
    canopy.position.set(x, 3.1, z);
    const table = new THREE.Mesh(a.unitBox, a.woodLightMat);
    table.scale.set(0.75, 0.52, 0.75); table.position.set(x, 0.26, z + 0.3);
    parent.add(pole, canopy, table);

    [-1.55, 1.55].forEach((ox, i) => {
        const bed = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
        bed.scale.set(1.06, 0.32, 2.55); bed.position.set(x + ox, 0.22, z + 0.3);
        const back = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
        back.scale.set(1.06, 0.72, 0.15); back.position.set(x + ox, 0.56, z - 0.82); back.rotation.x = -0.45;
        const towel = new THREE.Mesh(a.unitBox, a.towelMats[(colorIdx + i) % a.towelMats.length]);
        towel.scale.set(0.88, 0.05, 1.85); towel.position.set(x + ox, 0.4, z + 0.36);
        parent.add(bed, back, towel);
    });
}

function addTowerSquareFence(group, colliders, bx, bz, rotY, a) {
    const fg = new THREE.Group();
    fg.position.set(bx, 0, bz); fg.rotation.y = rotY;
    group.add(fg);

    const addRun = (x1, z1, x2, z2) => {
        const len = Math.hypot(x2 - x1, z2 - z1);
        const midX = (x1 + x2) / 2, midZ = (z1 + z2) / 2;
        const isEW = Math.abs(x2 - x1) > Math.abs(z2 - z1);
        const railTop = new THREE.Mesh(a.unitBox, a.fenceWoodMat);
        railTop.scale.set(isEW ? len : 0.14, 0.14, isEW ? 0.14 : len);
        railTop.position.set(midX, 0.95, midZ);
        const railBot = railTop.clone(); railBot.position.y = 0.48;
        fg.add(railTop, railBot);

        const steps = Math.max(2, Math.floor(len / 3.0));
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const post = new THREE.Mesh(a.unitBox, a.woodDarkMat);
            post.scale.set(0.22, 1.25, 0.22);
            post.position.set(x1 + (x2 - x1) * t, 0.62, z1 + (z2 - z1) * t);
            fg.add(post);
        }
    };

    const r = 15.5;
    addRun(-r, r, r, r);
    addRun(-r, -r, -r, r);
    addRun(r, -r, r, r);
    addRun(-r, -r, -4.5, -r);
    addRun(4.5, -r, r, -r);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx, 0.6, bz + r), new THREE.Vector3(r * 2, 1.2, 0.5)));
}

function addShopsWithFloatsAndSurfboards(group, colliders, bx, bz, rotY, a) {
    const g = new THREE.Group();
    g.position.set(bx, 0, bz); g.rotation.y = rotY;

    [-10.5, 0, 10.5].forEach((ox, i) => {
        const deck = new THREE.Mesh(a.unitBox, a.deckMat);
        deck.scale.set(8.6, 0.26, 7.0); deck.position.set(ox, 0.13, -2);
        const shop = new THREE.Mesh(a.unitBox, i === 1 ? a.shopWallMat2 : a.shopWallMat1);
        shop.scale.set(7.6, 3.3, 5.0); shop.position.set(ox, 1.9, -2.4);
        const awning = new THREE.Mesh(a.unitBox, i === 1 ? a.cabinBlueMat : a.cabinTealMat);
        awning.scale.set(8.0, 0.18, 1.9); awning.position.set(ox, 3.2, 0.85); awning.rotation.x = 0.25;
        const roof = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
        roof.scale.set(8.2, 0.28, 5.5); roof.position.set(ox, 3.68, -2.4);
        g.add(deck, shop, awning, roof);
    });

    [
        [-19.5, -1.5, 0.36, a.redMat, a.cabinWhiteMat, 0.2],
        [-17.9, 0.3, 0.36, a.cabinBlueMat, a.cabinWhiteMat, 1.1],
        [-18.7, -0.6, 1.05, a.yellowMat, a.redMat, 2.0]
    ].forEach(([rx, rz, ry, m1, m2, rotZ]) => {
        const rg = new THREE.Group();
        rg.position.set(rx, ry, rz); rg.rotation.set(Math.PI / 2, 0, rotZ);
        const ring = new THREE.Mesh(a.floatGeo, m1);
        const s1 = new THREE.Mesh(a.floatStripeGeo, m2);
        const s2 = s1.clone(); s2.rotation.z = Math.PI;
        rg.add(ring, s1, s2); g.add(rg);
    });

    const surfDeck = new THREE.Mesh(a.unitBox, a.deckMat);
    surfDeck.scale.set(4.4, 0.24, 2.0); surfDeck.position.set(19, 0.12, -1.2);
    const rackBar = new THREE.Mesh(a.unitBox, a.woodDarkMat);
    rackBar.scale.set(4.2, 0.14, 0.14); rackBar.position.set(19, 1.3, -1.5);
    g.add(surfDeck, rackBar);

    [-1.25, 0, 1.25].forEach((ox, i) => {
        const board = new THREE.Mesh(a.surfBoardGeo, a.surfMats[i]);
        board.scale.set(0.88, 1.0, 3.5); board.position.set(19 + ox, 1.75, -1.2); board.rotation.x = Math.PI / 2.2;
        g.add(board);
    });

    group.add(g);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx, 2.0, bz - 2), new THREE.Vector3(32, 4.0, 6.8)));
}

function getBalancedMixSlotType(gx, gz) {
    const col = ((gx % 3) + 3) % 3;
    const row = ((gz % 3) + 3) % 3;
    const flatGrid = new Uint8Array([
        0, 1, 2,
        3, 2, 0,
        1, 3, 2
    ]);
    return flatGrid[row * 3 + col];
}

export function buildDeclaredBeachSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getDeclaredAssets();
    const seaRot = getDeclaredSeaAngle(gx, gz);

    const sand = new THREE.Mesh(a.unitPlane, a.sandMat);
    sand.scale.set(75, 75, 1); sand.rotation.x = -Math.PI / 2; sand.position.set(bx, 0.06, bz);
    group.add(sand);

    const slotType = getBalancedMixSlotType(gx, gz);

    if (slotType === 0) {
        addTowerSquareFence(group, colliders, bx, bz, seaRot, a);
        const g = new THREE.Group();
        g.position.set(bx, 0, bz); g.rotation.y = seaRot;

        [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(([px, pz]) => {
            const leg = new THREE.Mesh(a.unitBox, a.woodDarkMat);
            leg.scale.set(0.38, 4.6, 0.38); leg.position.set(px - 2.5, 2.3, pz); g.add(leg);
        });
        const deck = new THREE.Mesh(a.unitBox, a.deckMat);
        deck.scale.set(6.4, 0.32, 6.8); deck.position.set(-2.5, 4.6, 0.4);

        const railF = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
        railF.scale.set(6.4, 0.16, 0.16); railF.position.set(-2.5, 5.65, 3.7);
        const railL = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
        railL.scale.set(0.16, 0.16, 6.8); railL.position.set(-5.6, 5.65, 0.4);
        const railR = railL.clone(); railR.position.set(0.6, 5.65, 0.4);
        [[-5.6, 3.7], [-2.5, 3.7], [0.6, 3.7], [-5.6, 0.4], [0.6, 0.4], [-5.6, -2.9], [0.6, -2.9]].forEach(([rx, rz]) => {
            const post = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
            post.scale.set(0.16, 1.0, 0.16); post.position.set(rx, 5.15, rz);
            g.add(post);
        });

        const cabin = new THREE.Mesh(a.unitBox, a.hqWallMat);
        cabin.scale.set(4.8, 3.0, 4.4); cabin.position.set(-2.5, 6.2, -0.3);
        const roof = new THREE.Mesh(a.unitBox, a.cabinBlueMat);
        roof.scale.set(5.6, 0.3, 5.6); roof.position.set(-2.5, 7.85, -0.2);
        const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.16, 8, 16), a.redMat);
        buoy.position.set(-0.5, 5.2, 3.85);

        g.add(deck, railF, railL, railR, cabin, roof, buoy);
        addDeclaredPalmWithDeck(g, 8.0, 0, 0.62, 0.5, a);
        group.add(g);
        colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx - 2.5, 4.0, bz), new THREE.Vector3(6.2, 8.0, 6.2)));
    } else if (slotType === 1) {
        addManagementAndPergolaSlot(group, colliders, bx, bz, seaRot, a);
    } else if (slotType === 2) {
        addShopsWithFloatsAndSurfboards(group, colliders, bx, bz, seaRot, a);
    } else {
        const g = new THREE.Group();
        g.position.set(bx, 0, bz); g.rotation.y = seaRot;
        [-14, 0, 14].forEach((rz, rowIdx) => {
            [-18, -6, 6, 18].forEach((cx, colIdx) => {
                addSimpleSunSet(g, cx, rz, (rowIdx + colIdx) % 3, a);
            });
        });
        group.add(g);
    }
}
