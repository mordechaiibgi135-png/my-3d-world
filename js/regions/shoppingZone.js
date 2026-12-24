import * as THREE from 'three';

let cachedShopAssets = null;
const _dummy = new THREE.Object3D();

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

function createSidewalkPlazaTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#a8b0ba';
    ctx.fillRect(0, 0, size, size);

    const tile = 64;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            const alt = ((x / tile + y / tile) % 2) === 0;
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.05)' : 'rgba(30, 41, 59, 0.06)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 3, 3);
}
// טקסטורת קיר חנות עם חלונות ראווה, דלת כניסה מרכזית, שלט וסחורה מוצגת מבפנים!
function createShopWallTex(opts) {
    const { wallHex, signHex, accentHex, displayType } = opts;
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    // קיר אבן/טיח חם
    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(90, 75, 55, 0.14)';
    for (let y = 32; y < size; y += 32) ctx.fillRect(0, y, size, 2);

    // כרכוב עליון + צוקל תחתון
    ctx.fillStyle = '#f7f2e8';
    ctx.fillRect(0, 0, size, 24);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(0, size - 28, size, 28);

    // שלט חנות רחב מעל החזית
    ctx.fillStyle = signHex;
    ctx.fillRect(36, 56, size - 72, 64);
    ctx.strokeStyle = '#f7f2e8';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 56, size - 72, 64);

    // סמל/כיתוב נקי על השלט
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(110, 82, size - 220, 14);

    // פס צבעוני תחת השלט
    ctx.fillStyle = accentHex;
    ctx.fillRect(36, 128, size - 72, 12);

    // דלת כניסה מרכזית מזמינה
    const doorX = 206, doorY = 180, doorW = 100, doorH = size - 208;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(doorX - 6, doorY - 6, doorW + 12, doorH + 6);
    ctx.fillStyle = '#334155';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(doorX + doorW * 0.48, doorY, 4, doorH);

    // שני חלונות ראווה גדולים משני צדי הדלת עם תצוגת מוצרים
    [42, 330].forEach(wx => {
        const wy = 190, ww = 140, wh = size - 235;
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);

        const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        grad.addColorStop(0, '#5a7896');
        grad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = grad;
        ctx.fillRect(wx, wy, ww, wh);

        // ציור מדפים / סחורה בחלון הראווה לפי סוג החנות
        if (displayType === 'market') {
            ['#b91c1c', '#d97706', '#3b6e29'].forEach((col, idx) => {
                ctx.fillStyle = col;
                ctx.fillRect(wx + 16, wy + 45 + idx * 65, ww - 32, 36);
            });
        } else if (displayType === 'fashion') {
            ['#9e3b20', '#2c5282', '#f7f2e8'].forEach((col, idx) => {
                ctx.fillStyle = col;
                ctx.fillRect(wx + 22 + idx * 36, wy + 55, 24, 135);
            });
        } else if (displayType === 'bakery') {
            ctx.fillStyle = '#7c4a2d';
            ctx.fillRect(wx + 14, wy + 135, ww - 28, 95);
            ctx.fillStyle = '#d97706';
            ctx.fillRect(wx + 24, wy + 110, 34, 24);
            ctx.fillRect(wx + 74, wy + 110, 34, 24);
        } else {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(wx + 20, wy + 45, ww - 40, 62);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(wx + 26, wy + 51, ww - 52, 50);
            ctx.fillStyle = '#7c4a2d';
            ctx.fillRect(wx + 16, wy + 145, ww - 32, 85);
        }
    });

    return sharpenTexture(new THREE.CanvasTexture(c), 1, 1);
}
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

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createSidewalkPlazaTex(), roughness: 0.88 }));
    const grassMat = markShared(new THREE.MeshStandardMaterial({ map: createShopGrassTex(), roughness: 0.92 }));

    // 4 חנויות שונות ומובחנות בכל משבצת!
    const marketMat = markShared(new THREE.MeshStandardMaterial({
        map: createShopWallTex({ wallHex: '#ebe3d5', signHex: '#2f6f4e', accentHex: '#d97706', displayType: 'market' }),
        roughness: 0.76
    }));
    const fashionMat = markShared(new THREE.MeshStandardMaterial({
        map: createShopWallTex({ wallHex: '#e5dccb', signHex: '#881337', accentHex: '#b34b2e', displayType: 'fashion' }),
        roughness: 0.76
    }));
    const bakeryMat = markShared(new THREE.MeshStandardMaterial({
        map: createShopWallTex({ wallHex: '#dfd1ba', signHex: '#9e3b20', accentHex: '#d97706', displayType: 'bakery' }),
        roughness: 0.78
    }));
    const techBooksMat = markShared(new THREE.MeshStandardMaterial({
        map: createShopWallTex({ wallHex: '#dce3ec', signHex: '#2c5282', accentHex: '#334155', displayType: 'tech' }),
        roughness: 0.75
    }));

    // גגות בולטים מעט (+0.3 מטר, גובה 0.5 מטר) בדיוק בסגנון העיר המרכזית
    const roofIvoryMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf7f2e8 }));
    const roofSlateMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const roofTerracottaMat = markShared(new THREE.MeshLambertMaterial({ color: 0xb34b2e }));
    const roofBlueMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2c5282 }));

    const benchWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.82 }));
    const tireMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
    const lampGlobeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.5 }));
    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b6e29, roughness: 0.78, flatShading: true }));

    cachedShopAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, treeCrownGeo,
        plazaMat, grassMat, marketMat, fashionMat, bakeryMat, techBooksMat,
        roofIvoryMat, roofSlateMat, roofTerracottaMat, roofBlueMat,
        benchWoodMat, tireMat, lampGlobeMat, trunkMat, oakMat
    };
    return cachedShopAssets;
}
function buildBatched(parent, geo, mat, items) {
    if (!items || items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        _dummy.position.set(it.x, it.y, it.z);
        _dummy.rotation.set(0, it.ry || 0, 0);
        _dummy.scale.set(it.sx, it.sy, it.sz);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
    }
    parent.add(im);
}

// מבנה חנות נקי ומפורט עם גג בולט בסגנון העיר המרכזית ואביזרי כניסה מזמינים
function addSingleStore(group, colliders, batches, x, z, w, h, d, rotY, wallMat, roofMat, propType, a) {
    const storeGroup = new THREE.Group();
    storeGroup.position.set(x, 0, z);
    storeGroup.rotation.y = rotY;
    group.add(storeGroup);

    const wall = new THREE.Mesh(a.unitBox, wallMat);
    wall.scale.set(w, h, d);
    wall.position.set(0, h * 0.5, 0);

    const roof = new THREE.Mesh(a.unitBox, roofMat);
    roof.scale.set(w + 0.3, 0.5, d + 0.3);
    roof.position.set(0, h + 0.25, 0);

    storeGroup.add(wall, roof);

    // הוספת התנגשות מדויקת למבנה החנות
    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, h * 0.5, z),
        new THREE.Vector3(swap ? d : w, h, swap ? w : d)
    ));

    // אביזרים ייחודיים בחזית כל חנות (+Z של החנות) להמחשת אופי הרכישה
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const toWorld = (lx, lz) => ({
        wx: x + lx * cos + lz * sin,
        wz: z - lx * sin + lz * cos
    });

    if (propType === 'market') {
        // דוכני ארגזים צבעוניים בחזית הסופרמרקט
        [-4.5, 4.5].forEach((lx, i) => {
            const crate = new THREE.Mesh(a.unitBox, i === 0 ? a.roofTerracottaMat : a.roofIvoryMat);
            crate.scale.set(2.4, 0.85, 1.3);
            crate.position.set(lx, 0.42, d * 0.5 + 1.1);
            storeGroup.add(crate);
        });
    } else if (propType === 'bakery') {
        // שולחנות וכיסאות קטנים בחזית בית הקפה והמאפייה
        [-4.2, 4.2].forEach(lx => {
            const p = toWorld(lx, d * 0.5 + 1.8);
            batches.poles.push({ x: p.wx, y: 0.4, z: p.wz, sx: 0.1, sy: 0.8, sz: 0.1 });
            batches.benchWood.push({ x: p.wx, y: 0.82, z: p.wz, ry: rotY, sx: 1.3, sy: 0.1, sz: 1.3 });
        });
    }
}
export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();

    // רחבת טיילת קניות מרוצפת
    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(75, 75, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    // מדשאת יער מרכזית בצורת צלב/כיכר בין 4 החנויות
    const lawnNS = new THREE.Mesh(a.unitPlane, a.grassMat);
    lawnNS.scale.set(9, 44, 1);
    lawnNS.rotation.x = -Math.PI / 2;
    lawnNS.position.set(bx, 0.08, bz);

    const lawnEW = new THREE.Mesh(a.unitPlane, a.grassMat);
    lawnEW.scale.set(44, 9, 1);
    lawnEW.rotation.x = -Math.PI / 2;
    lawnEW.position.set(bx, 0.08, bz);
    group.add(lawnNS, lawnEW);

    const batches = {
        benchWood: [], poles: [], globes: [], trunks: [], crowns: []
    };

    // 4 מבני חנויות שונים בכל משבצת — כולם פונים אל הכיכר המרכזית ושבילי ההליכה!
    const stores = [
        {
            ox: -16, oz: -16, w: 18, h: 7.4, d: 15, rotY: 0,
            wallMat: a.marketMat, roofMat: a.roofIvoryMat, propType: 'market'
        },
        {
            ox: 16, oz: -16, w: 17, h: 8.2, d: 16, rotY: 0,
            wallMat: a.fashionMat, roofMat: a.roofTerracottaMat, propType: 'fashion'
        },
        {
            ox: -16, oz: 16, w: 18, h: 6.8, d: 15, rotY: Math.PI,
            wallMat: a.bakeryMat, roofMat: a.roofSlateMat, propType: 'bakery'
        },
        {
            ox: 16, oz: 16, w: 17, h: 8.8, d: 16, rotY: Math.PI,
            wallMat: a.techBooksMat, roofMat: a.roofBlueMat, propType: 'tech'
        }
    ];

    // סיבוב סדר 4 החנויות בין משבצות כדי ליצור גיוון טבעי
    const shift = Math.abs(gx + gz + idx) % 4;
    for (let i = 0; i < stores.length; i++) {
        const pos = stores[i];
        const theme = stores[(i + shift) % stores.length];
        addSingleStore(
            group, colliders, batches,
            bx + pos.ox, bz + pos.oz,
            pos.w, theme.h, pos.d, pos.rotY,
            theme.wallMat, theme.roofMat, theme.propType, a
        );
    }
    // ספסלים ופנסים בתוך שטחי הדשא בלבד + עצים מוצלים
    const benchSpots = [
        { x: bx - 14, z: bz - 2, ry: 0 },
        { x: bx + 14, z: bz + 2, ry: Math.PI },
        { x: bx - 2,  z: bz - 14, ry: Math.PI / 2 },
        { x: bx + 2,  z: bz + 14, ry: -Math.PI / 2 }
    ];

    benchSpots.forEach(sp => {
        const c = Math.cos(sp.ry);
        const s = Math.sin(sp.ry);
        batches.benchWood.push(
            { x: sp.x, y: 0.45, z: sp.z, ry: sp.ry, sx: 2.0, sy: 0.08, sz: 0.52 },
            { x: sp.x - 0.22 * s, y: 0.7, z: sp.z - 0.22 * c, ry: sp.ry, sx: 2.0, sy: 0.42, sz: 0.08 }
        );
        batches.poles.push({ x: sp.x + 1.45 * c, y: 1.85, z: sp.z - 1.45 * s, sx: 0.07, sy: 3.6, sz: 0.07 });
        batches.globes.push({ x: sp.x + 1.45 * c, y: 3.8, z: sp.z - 1.45 * s, sx: 0.26, sy: 0.3, sz: 0.26 });
    });

    [[-26, 0], [26, 0], [0, -26], [0, 26]].forEach(([tx, tz]) => {
        batches.trunks.push({ x: bx + tx, y: 1.25, z: bz + tz, sx: 0.24, sy: 2.5, sz: 0.24 });
        batches.crowns.push({ x: bx + tx, y: 3.4, z: bz + tz, sx: 1, sy: 1, sz: 1 });
    });

    buildBatched(group, a.unitBox, a.benchWoodMat, batches.benchWood);
    buildBatched(group, a.cylGeo, a.tireMat, batches.poles);
    buildBatched(group, a.sphereGeo, a.lampGlobeMat, batches.globes);
    buildBatched(group, a.cylGeo, a.trunkMat, batches.trunks);
    buildBatched(group, a.treeCrownGeo, a.oakMat, batches.crowns);
}
