import * as THREE from 'three';

let cachedAssets = null;
const _dummy = new THREE.Object3D();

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

function hashSeed(a, b, c = 0) {
    let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1442695041);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return (n ^ (n >>> 16)) >>> 0;
}

// אותה רצפה בדיוק של מרכז הקניות (בגובה y = 0.06)
function createBalancedPlazaTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#c2bdb3';
    ctx.fillRect(0, 0, size, size);

    const step = 32;
    for (let y = 0; y < size; y += step) {
        const shift = ((y / step) % 2) * (step * 0.5);
        for (let x = -step; x < size + step; x += step) {
            const isAlt = ((x / step + y / step) % 2) === 0;
            ctx.fillStyle = isAlt ? '#c8c3b9' : '#bcb7ad';
            ctx.fillRect(x + shift + 1, y + 1, step - 2, step - 2);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 9);
    return tex;
}

// טקסטורת אבנים ירושלמיות זהה 1:1 למרכז הקניות (עם repeat למניעת מתיחה!)
function createStoneFacadeTex(baseHex, groutHex, cols = 4, rows = 8) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = groutHex;
    ctx.fillRect(0, 0, 128, 128);

    const w = 128 / cols;
    const h = 128 / rows;
    for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (w * 0.5);
        for (let col = -1; col <= cols; col++) {
            ctx.fillStyle = baseHex;
            ctx.fillRect(col * w + offset + 1, r * h + 1, w - 2, h - 2);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
}

// טקסטורת זכוכית משתקפת נקייה זהה למרכז הקניות
function createGlassTex() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 0, 128);
    bg.addColorStop(0, '#273c52');
    bg.addColorStop(0.55, '#3b5773');
    bg.addColorStop(1, '#2d445c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(8, 42, 112, 2);
    ctx.fillRect(8, 84, 112, 2);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(48, 0);
    ctx.lineTo(18, 128);
    ctx.lineTo(0, 128);
    ctx.closePath();
    ctx.fill();

    return new THREE.CanvasTexture(c);
}

function getAssets() {
    if (cachedAssets) return cachedAssets;

    cachedAssets = {
        box: markShared(new THREE.BoxGeometry(1, 1, 1)),
        plane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.4)),

        plazaMat: markShared(new THREE.MeshLambertMaterial({ map: createBalancedPlazaTex() })),
        lawnMat: markShared(new THREE.MeshLambertMaterial({ color: 0x4e8550 })),
        roofMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2c3e50 })),
        trimMat: markShared(new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })),
        glassMat: markShared(new THREE.MeshLambertMaterial({ map: createGlassTex() })),
        redMat: markShared(new THREE.MeshLambertMaterial({ color: 0xb91c1c })),
        blueMat: markShared(new THREE.MeshLambertMaterial({ color: 0x1d4ed8 })),

        stoneLightMat: markShared(new THREE.MeshLambertMaterial({ map: createStoneFacadeTex('#e9e2d0', '#ccc3ae', 4, 8) })),
        stoneWarmMat: markShared(new THREE.MeshLambertMaterial({ map: createStoneFacadeTex('#dfd5c0', '#c2b69f', 4, 8) })),
        concreteLightMat: markShared(new THREE.MeshLambertMaterial({ map: createStoneFacadeTex('#cfd6de', '#b4bcc6', 3, 6) })),

        trunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        crownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedAssets;
}

function addBlock(group, colliders, x, z, w, h, d, mat, a) {
    addPart(group, a.box, mat, x, h * 0.5, z, w, h, d);
    addPart(group, a.box, a.trimMat, x, h + 0.25, z, w + 0.5, 0.5, d + 0.5);
    addPart(group, a.box, a.roofMat, x, h + 0.6, z, w - 1.2, 0.22, d - 1.2);
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.7) * 0.5, z),
        new THREE.Vector3(w, h + 0.7, d)
    ));
}

function addGlassBay(group, x, z, w, h, d, a) {
    addPart(group, a.box, a.trimMat, x, h * 0.5 + 1.2, z, w + 0.3, h + 0.3, d);
    addPart(group, a.box, a.glassMat, x, h * 0.5 + 1.2, z + d * 0.5 + 0.02, w, h, 0.08);
}

export function buildCivicSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAssets();

    // בדיוק כמו מרכז הקניות: גובה y = 0.06 כדי שלא ייבלע מתחת לקרקע!
    const plaza = addPart(group, a.plane, a.plazaMat, bx, 0.06, bz, 75, 1, 75);
    plaza.rotation.x = -Math.PI / 2;

    // 4 ערוגות גינון סימטריות בפינות + עצים בסגנון העיר
    const corners = [[-25, -25], [25, -25], [-25, 25], [25, 25]];
    const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.trunkMat, 4);
    const crownsIM = new THREE.InstancedMesh(a.crownGeo, a.crownMat, 4);

    corners.forEach(([ox, oz], i) => {
        const lawn = addPart(group, a.plane, a.lawnMat, bx + ox, 0.075, bz + oz, 9.5, 1, 9.5);
        lawn.rotation.x = -Math.PI / 2;

        _dummy.position.set(bx + ox, 1.0, bz + oz);
        _dummy.updateMatrix();
        trunksIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(bx + ox, 2.8, bz + oz);
        _dummy.updateMatrix();
        crownsIM.setMatrixAt(i, _dummy.matrix);
    });
    group.add(trunksIM, crownsIM);

    const type = hashSeed(gx, gz, idx) % 7;

    if (type === 0) {
        // 1. עירייה - קומפלקס U מונומנטלי מאבן ירושלמית עם חזית זכוכית מרכזית
        addBlock(group, colliders, bx, bz - 12, 34, 14.0, 14, a.stoneLightMat, a);
        addGlassBay(group, bx, bz - 5.0, 16, 9.5, 0.2, a);
        addBlock(group, colliders, bx - 12, bz + 1, 10, 9.5, 14, a.stoneWarmMat, a);
        addBlock(group, colliders, bx + 12, bz + 1, 10, 9.5, 14, a.stoneWarmMat, a);
    } else if (type === 1) {
        // 2. משטרה - מבנה אבן ירושלמית עם פס כחול ואגף זכוכית ריבועי
        addBlock(group, colliders, bx, bz - 8, 34, 11.5, 16, a.stoneLightMat, a);
        addPart(group, a.box, a.blueMat, bx, 10.6, bz + 0.05, 34.2, 0.65, 0.2);
        addGlassBay(group, bx, bz + 0.05, 18, 7.2, 0.2, a);
    } else if (type === 2) {
        // 3. כיבוי אש - מבנה ראשי עם פס אדום + מגדל תצפית ריבועי גבוה מימין
        addBlock(group, colliders, bx - 4, bz - 8, 30, 10.5, 16, a.stoneLightMat, a);
        addPart(group, a.box, a.redMat, bx - 4, 9.6, bz + 0.05, 30.2, 0.65, 0.2);
        addGlassBay(group, bx - 4, bz + 0.05, 16, 6.4, 0.2, a);
        addBlock(group, colliders, bx + 15, bz - 8, 7.5, 18.5, 9, a.stoneWarmMat, a);
    } else if (type === 3) {
        // 4. בית חולים - בניין מדורג גבוה עם אגף עליון וצלב אדום ריבועי
        addBlock(group, colliders, bx, bz - 8, 36, 15.0, 17, a.concreteLightMat, a);
        addGlassBay(group, bx - 4, bz + 0.55, 18, 10.5, 0.2, a);
        addBlock(group, colliders, bx - 6, bz - 8, 18, 18.0, 13, a.stoneLightMat, a);
        addPart(group, a.box, a.redMat, bx + 11, 11.5, bz + 0.6, 1.0, 3.2, 0.2);
        addPart(group, a.box, a.redMat, bx + 11, 11.5, bz + 0.6, 3.2, 1.0, 0.2);
    } else if (type === 4) {
        // 5. בית משפט - היכל אבן ירושלמית מדורג עם חזית קוביות סימטרית
        addBlock(group, colliders, bx, bz - 9, 36, 14.5, 16, a.stoneLightMat, a);
        addBlock(group, colliders, bx, bz + 2, 20, 9.0, 8, a.stoneWarmMat, a);
        addGlassBay(group, bx, bz + 6.05, 14, 6.2, 0.2, a);
    } else if (type === 5) {
        // 6. ספרייה עירונית / היכל תרבות - זוג אגפים המחוברים בגשר זכוכית עליון
        addBlock(group, colliders, bx - 12, bz - 4, 13, 12.5, 24, a.stoneWarmMat, a);
        addBlock(group, colliders, bx + 12, bz - 4, 13, 12.5, 24, a.stoneWarmMat, a);
        addPart(group, a.box, a.glassMat, bx, 9.0, bz - 4, 11, 4.2, 10);
        addPart(group, a.box, a.trimMat, bx, 11.3, bz - 4, 11.4, 0.45, 10.4);
    } else {
        // 7. בית ספר - קמפוס דו-אגפי מרובע מאבן ירושלמית חמה
        addBlock(group, colliders, bx - 3, bz - 11, 32, 9.5, 14, a.stoneLightMat, a);
        addGlassBay(group, bx - 3, bz - 3.95, 18, 5.8, 0.2, a);
        addBlock(group, colliders, bx + 11, bz + 2, 12, 8.5, 14, a.stoneWarmMat, a);
    }
}
