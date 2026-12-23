import * as THREE from 'three';

let cachedShopAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function sharpenTexture(tex, rx = 1, ry = 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
}

// טקסטורת טיילת קניות מרוצפת וחמה
function createPromenadeTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#b8afa2';
    ctx.fillRect(0, 0, size, size);

    const tile = 64;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            const alt = ((x / tile + y / tile) % 2) === 0;
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.06)' : 'rgba(60, 50, 40, 0.06)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(80, 70, 58, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 3, 3);
}
// טקסטורת חניון עם קווי סימון חניה חדים
function createParkingLotTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#2d3540';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 600; i++) {
        const px = (i * 97) % size;
        const py = (i * 173) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(px, py, 3, 3);
    }

    ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
    const bayW = 64;
    for (let x = 0; x <= size; x += bayW) {
        ctx.fillRect(x - 2, 16, 4, 150);
        ctx.fillRect(x - 2, size - 166, 4, 150);
    }
    ctx.fillRect(0, 16, size, 4);
    ctx.fillRect(0, size - 20, size, 4);

    return sharpenTexture(new THREE.CanvasTexture(c), 2, 1);
}

// טקסטורת חזית קניון / חנויות עם חלונות ראווה, שלטים וקיר אבן חם
function createStorefrontFacadeTex(wallHex, signColors, isTwoStory) {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, size, size);

    // סיתות אבן עדין
    ctx.fillStyle = 'rgba(95, 76, 52, 0.14)';
    for (let y = 32; y < size; y += 32) ctx.fillRect(0, y, size, 2);

    // כרכוב עליון
    ctx.fillStyle = '#f7f2e8';
    ctx.fillRect(0, 0, size, 24);

    // קומה שנייה (אם קיימת) עם חלונות משרדים/קניון עדינים
    if (isTwoStory) {
        for (let i = 0; i < 6; i++) {
            const wx = 26 + i * 82;
            ctx.fillStyle = '#f7f2e8';
            ctx.fillRect(wx - 4, 52, 56, 118);
            ctx.fillStyle = '#4c6885';
            ctx.fillRect(wx, 56, 48, 110);
        }
        ctx.fillStyle = '#f7f2e8';
        ctx.fillRect(0, 198, size, 14);
    }

    // שורת חנויות בקומת הקרקע (3 חנויות עם שלט וחלון ראווה רחב)
    const shopTop = isTwoStory ? 226 : 64;
    const shopW = size / 3;

    for (let s = 0; s < 3; s++) {
        const sx = s * shopW + 12;
        const sw = shopW - 24;

        // שלט חנות צבעוני-מאופק
        ctx.fillStyle = signColors[s % signColors.length];
        ctx.fillRect(sx, shopTop, sw, 38);

        // פס כיתוב לבן מדומה על השלט
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fillRect(sx + sw * 0.2, shopTop + 14, sw * 0.6, 10);

        // מסגרת חלון ראווה + זכוכית חמה ומוארת בעדינות
        const winY = shopTop + 48;
        const winH = size - winY - 18;
        ctx.fillStyle = '#334155';
        ctx.fillRect(sx - 3, winY - 3, sw + 6, winH + 6);

        const grad = ctx.createLinearGradient(sx, winY, sx, winY + winH);
        grad.addColorStop(0, '#5a7896');
        grad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = grad;
        ctx.fillRect(sx, winY, sw, winH);
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 1, 1);
}
// דשא-יער עמוק (#173322) לערוגות בטיילת הקניות
function createShopGrassTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#173322';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(12, 28, 18, 0.55)' : 'rgba(32, 68, 46, 0.40)');
        grad.addColorStop(1, 'rgba(23, 51, 34, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1600; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(10, 22, 14, 0.75)' : 'rgba(36, 76, 51, 0.55)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 2, 2);
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 10));
    const sphereGeo = markShared(new THREE.SphereGeometry(1, 10, 8));
    const treeCrownGeo = markShared(new THREE.DodecahedronGeometry(1.75, 0));

    const promenadeMat = markShared(new THREE.MeshStandardMaterial({ map: createPromenadeTex(), roughness: 0.88 }));
    const parkingMat = markShared(new THREE.MeshStandardMaterial({ map: createParkingLotTex(), roughness: 0.88 }));
    const grassMat = markShared(new THREE.MeshStandardMaterial({ map: createShopGrassTex(), roughness: 0.92 }));

    const mallTwoStoryMat = markShared(new THREE.MeshStandardMaterial({
        map: createStorefrontFacadeTex('#e5dccb', ['#2c5282', '#9e3b20', '#2f6f4e'], true),
        roughness: 0.76
    }));
    const stripSingleMat = markShared(new THREE.MeshStandardMaterial({
        map: createStorefrontFacadeTex('#dfd3be', ['#b45309', '#1e40af', '#881337'], false),
        roughness: 0.78
    }));
    const stripWarmMat = markShared(new THREE.MeshStandardMaterial({
        map: createStorefrontFacadeTex('#d6c6ad', ['#2f6f4e', '#9e3b20', '#334155'], false),
        roughness: 0.78
    }));

    // גגות בסגנון העיר המרכזית (בולטים 0.3 מטר, גובה 0.5 מטר)
    const roofIvoryMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf7f2e8 }));
    const roofSlateMat = markShared(new THREE.MeshLambertMaterial({ color: 0x475569 }));
    const roofTerracottaMat = markShared(new THREE.MeshLambertMaterial({ color: 0xb34b2e }));

    const benchWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.82 }));
    const tireMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
    const lampGlobeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.5 }));
    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b6e29, roughness: 0.78, flatShading: true }));

    // חומר גנרי למכוניות חונות עם צביעת מופעים (InstancedMesh)
    const carBodyMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.2 }));
    const carGlassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x263849, roughness: 0.2, metalness: 0.4 }));
    const carPalette = [0xf8fafc, 0xcbd5e1, 0x475569, 0x1e3a5f, 0x7f1d1d, 0xd6ccc2];

    cachedShopAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, treeCrownGeo,
        promenadeMat, parkingMat, grassMat,
        mallTwoStoryMat, stripSingleMat, stripWarmMat,
        roofIvoryMat, roofSlateMat, roofTerracottaMat,
        benchWoodMat, tireMat, lampGlobeMat, trunkMat, oakMat,
        carBodyMat, carGlassMat, carPalette
    };
    return cachedShopAssets;
}
function buildBatched(parent, geo, mat, items, colors = null) {
    if (!items || items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        _dummy.position.set(it.x, it.y, it.z);
        _dummy.rotation.set(0, it.ry || 0, 0);
        _dummy.scale.set(it.sx, it.sy, it.sz);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
        if (colors && colors[i] !== undefined) {
            _tempColor.setHex(colors[i]);
            im.setColorAt(i, _tempColor);
        }
    }
    parent.add(im);
}

function createShopContext(group, colliders, bx, bz, rotY, a) {
    const slotGroup = new THREE.Group();
    slotGroup.position.set(bx, 0, bz);
    slotGroup.rotation.y = rotY;
    group.add(slotGroup);

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);

    const pushCollider = (lx, ly, lz, w, h, d) => {
        const wx = bx + lx * cos + lz * sin;
        const wz = bz - lx * sin + lz * cos;
        const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(wx, ly, wz),
            new THREE.Vector3(swap ? d : w, h, swap ? w : d)
        ));
    };

    const b = {
        carBodies: [], carColors: [], carCabins: [],
        benchWood: [], poles: [], globes: [], trunks: [], crowns: []
    };

    const addStoreBuilding = (x, z, w, h, d, facadeMat, roofMat) => {
        const wall = new THREE.Mesh(a.unitBox, facadeMat);
        wall.scale.set(w, h, d);
        wall.position.set(x, h * 0.5, z);

        // גג תואם בול ב-DNA של העיר המרכזית (+0.3 מטר היקף, גובה 0.5 מטר)
        const roof = new THREE.Mesh(a.unitBox, roofMat);
        roof.scale.set(w + 0.3, 0.5, d + 0.3);
        roof.position.set(x, h + 0.25, z);

        slotGroup.add(wall, roof);
        pushCollider(x, h * 0.5, z, w, h, d);
    };

    const addGround = (x, y, z, w, d, mat) => {
        const m = new THREE.Mesh(a.unitPlane, mat);
        m.scale.set(w, d, 1);
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, y, z);
        slotGroup.add(m);
    };

    const addParkedCar = (x, z, ry, colorHex) => {
        b.carBodies.push({ x, y: 0.52, z, ry, sx: 1.85, sy: 0.65, sz: 4.1 });
        b.carColors.push(colorHex);
        b.carCabins.push({ x, y: 1.06, z, ry, sx: 1.56, sy: 0.52, sz: 2.05 });
        pushCollider(x, 0.8, z, 1.9, 1.5, 4.1);
    };

    const addLawnBenchAndTree = (x, z, ry) => {
        const c = Math.cos(ry);
        const s = Math.sin(ry);
        b.benchWood.push(
            { x, y: 0.45, z, ry, sx: 2.0, sy: 0.08, sz: 0.52 },
            { x: x - 0.22 * s, y: 0.7, z: z - 0.22 * c, ry, sx: 2.0, sy: 0.42, sz: 0.08 }
        );
        b.poles.push({ x: x + 1.4 * c, y: 1.85, z: z - 1.4 * s, sx: 0.07, sy: 3.6, sz: 0.07 });
        b.globes.push({ x: x + 1.4 * c, y: 3.8, z: z - 1.4 * s, sx: 0.26, sy: 0.3, sz: 0.26 });
        b.trunks.push({ x: x - 2.2 * c, y: 1.25, z: z + 2.2 * s, sx: 0.24, sy: 2.5, sz: 0.24 });
        b.crowns.push({ x: x - 2.2 * c, y: 3.4, z: z + 2.2 * s, sx: 1, sy: 1, sz: 1 });
    };

    return { slotGroup, b, addStoreBuilding, addGround, addParkedCar, addLawnBenchAndTree };
}
export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();
    const rotSteps = Math.abs(gx * 3 + gz * 5 + idx) % 4;
    const rotY = rotSteps * (Math.PI / 2);
    const ctx = createShopContext(group, colliders, bx, bz, rotY, a);

    // ריצוף טיילת קניות בסיסי
    ctx.addGround(0, 0.06, 0, 75, 75, a.promenadeMat);

    const layoutType = Math.abs(gx + gz * 2 + idx) % 3;

    if (layoutType === 0) {
        // === סגנון 1: קניון מרכזי דו-קומתי + חניון חזיתי מסודר עם מכוניות ===
        ctx.addStoreBuilding(0, -14, 34, 10.5, 18, a.mallTwoStoryMat, a.roofIvoryMat);
        ctx.addStoreBuilding(-21, -8, 8, 6.2, 14, a.stripSingleMat, a.roofTerracottaMat);
        ctx.addStoreBuilding( 21, -8, 8, 6.2, 14, a.stripWarmMat, a.roofSlateMat);

        // חניון חזיתי מסודר + מכוניות חונות
        ctx.addGround(0, 0.08, 13, 44, 18, a.parkingMat);
        [-16, -11, -6, 6, 11, 16].forEach((cx, i) => {
            ctx.addParkedCar(cx, 7.5, 0, a.carPalette[(i + idx) % a.carPalette.length]);
            if (i % 2 === 0) {
                ctx.addParkedCar(cx, 18.5, Math.PI, a.carPalette[(i + 2) % a.carPalette.length]);
            }
        });

        // איי ירק וספסלים משני צדי הכניסה לקניון
        ctx.addGround(-17, 0.08, 0, 12, 6, a.grassMat);
        ctx.addGround( 17, 0.08, 0, 12, 6, a.grassMat);
        ctx.addLawnBenchAndTree(-17, 0, 0);
        ctx.addLawnBenchAndTree( 17, 0, 0);

    } else if (layoutType === 1) {
        // === סגנון 2: מתחם קניות פתוח בצורת ר' ("ביג") עם חניון מרכזי ===
        ctx.addStoreBuilding(0, -18, 38, 6.4, 13, a.stripSingleMat, a.roofTerracottaMat);
        ctx.addStoreBuilding(-19, -2, 12, 6.4, 24, a.stripWarmMat, a.roofSlateMat);

        ctx.addGround(6, 0.08, 8, 28, 22, a.parkingMat);
        [-4, 1, 6, 11, 16].forEach((cx, i) => {
            ctx.addParkedCar(cx, 1.5, 0, a.carPalette[(i + idx + 1) % a.carPalette.length]);
            if (i !== 2) {
                ctx.addParkedCar(cx, 14.5, Math.PI, a.carPalette[(i + 3) % a.carPalette.length]);
            }
        });

        // מדשאת ישיבה מרכזית עם ספסלים ופנסים
        ctx.addGround(-17, 0.08, 17, 14, 12, a.grassMat);
        ctx.addLawnBenchAndTree(-17, 15, 0);
        ctx.addLawnBenchAndTree(-17, 19, Math.PI);
    } else {
        // === סגנון 3: שדרת חנויות משני הצדדים עם פארק-שדרה ירוק במרכז ===
        ctx.addStoreBuilding(-16, -6, 13, 6.6, 30, a.stripSingleMat, a.roofSlateMat);
        ctx.addStoreBuilding( 16, -6, 13, 6.6, 30, a.mallTwoStoryMat, a.roofIvoryMat);

        // שדרת דשא מרכזית בין החנויות
        ctx.addGround(0, 0.08, -6, 11, 28, a.grassMat);
        ctx.addLawnBenchAndTree(0, -14, Math.PI / 2);
        ctx.addLawnBenchAndTree(0,  -4, -Math.PI / 2);
        ctx.addLawnBenchAndTree(0,   5, Math.PI / 2);

        // חניון רוחבי בחזית
        ctx.addGround(0, 0.08, 18, 44, 13, a.parkingMat);
        [-16, -10, -4, 4, 10, 16].forEach((cx, i) => {
            ctx.addParkedCar(cx, 18, 0, a.carPalette[(i + idx + 2) % a.carPalette.length]);
        });
    }

    // איחוד כל המופעים למהירות שיא (60 FPS)
    buildBatched(ctx.slotGroup, a.unitBox, a.carBodyMat, ctx.b.carBodies, ctx.b.carColors);
    buildBatched(ctx.slotGroup, a.unitBox, a.carGlassMat, ctx.b.carCabins);
    buildBatched(ctx.slotGroup, a.unitBox, a.benchWoodMat, ctx.b.benchWood);
    buildBatched(ctx.slotGroup, a.cylGeo, a.tireMat, ctx.b.poles);
    buildBatched(ctx.slotGroup, a.sphereGeo, a.lampGlobeMat, ctx.b.globes);
    buildBatched(ctx.slotGroup, a.cylGeo, a.trunkMat, ctx.b.trunks);
    buildBatched(ctx.slotGroup, a.treeCrownGeo, a.oakMat, ctx.b.crowns);
}
