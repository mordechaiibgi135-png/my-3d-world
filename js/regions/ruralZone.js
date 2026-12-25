import * as THREE from 'three';

let cachedRuralAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createRuralMeadowTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#567a3a';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89 + 17) % size;
        const py = (i * 149 + 31) % size;
        const rad = 36 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(68, 98, 44, 0.42)' : 'rgba(102, 138, 66, 0.35)');
        grad.addColorStop(1, 'rgba(86, 122, 58, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(64, 92, 40, 0.5)';
        else if (t === 1) ctx.fillStyle = 'rgba(114, 150, 76, 0.42)';
        else ctx.fillStyle = 'rgba(92, 128, 58, 0.45)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createNaturalFieldTex(baseHex, furrowHex, cropHex) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const step = 32;
    for (let x = 0; x < size; x += step) {
        ctx.fillStyle = furrowHex;
        ctx.fillRect(x, 0, 7, size);

        if (cropHex) {
            ctx.fillStyle = cropHex;
            ctx.fillRect(x + 11, 0, 14, size);
        }
    }

    for (let i = 0; i < 600; i++) {
        const x = (i * 97) % size;
        const y = (i * 173) % size;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
}

function createBarnWoodTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#8f4a32';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(78, 36, 22, 0.38)';
    for (let x = 0; x < size; x += 12) {
        ctx.fillRect(x, 0, 2, size);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
}

function createSiloMetalTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 16) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0, y, size, 2.5);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(0, y + 2.5, size, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createHayBaleTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cfa04c';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 500; i++) {
        const x = (i * 43) % size;
        const y = (i * 79) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(234, 198, 118, 0.45)' : 'rgba(166, 120, 46, 0.35)';
        ctx.fillRect(x, y, 6, 1.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createTerracottaTileTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 8) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + 6, size, 2);
        ctx.fillStyle = lightHex;
        ctx.fillRect(0, y, size, 1.5);
        const off = ((y / 8) % 2) * 4;
        for (let x = -8; x < size + 8; x += 8) ctx.fillRect(x + off, y, 1.5, 8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.5);
    return tex;
}
function createGableRoofGeo() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0, 1);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    geo.translate(0, 0, -0.5);
    return geo;
}

function getRuralAssets() {
    if (cachedRuralAssets) return cachedRuralAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 16));
    const coneGeo = markShared(new THREE.ConeGeometry(1, 1, 16));
    const gableRoofGeo = markShared(createGableRoofGeo());

    const greenhouseGeo = markShared(new THREE.CylinderGeometry(3.4, 3.4, 19, 14, 1, false, 0, Math.PI));
    greenhouseGeo.rotateZ(Math.PI / 2);
    greenhouseGeo.rotateY(Math.PI / 2);

    const hayBaleGeo = markShared(new THREE.CylinderGeometry(1.0, 1.0, 1.5, 12));
    hayBaleGeo.rotateZ(Math.PI / 2);

    const plantBushGeo = markShared(new THREE.DodecahedronGeometry(0.4, 0));
    const veggieFruitGeo = markShared(new THREE.SphereGeometry(0.11, 6, 5));
    const fieldCabbageGeo = markShared(new THREE.DodecahedronGeometry(0.36, 0));
    const wheatClumpGeo = markShared(new THREE.ConeGeometry(0.32, 0.95, 5));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.36, 2.6, 6));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.9, 0));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.05, 5.4, 8));

    const meadowMat = markShared(new THREE.MeshStandardMaterial({ map: createRuralMeadowTex(), roughness: 0.94 }));
    const plowedFieldMat = markShared(new THREE.MeshStandardMaterial({ map: createNaturalFieldTex('#7a5c43', '#5c432e', null), roughness: 0.94 }));
    const wheatFieldMat = markShared(new THREE.MeshStandardMaterial({ map: createNaturalFieldTex('#9c7d48', '#785e32', '#cfa44c'), roughness: 0.9 }));
    const greenFieldMat = markShared(new THREE.MeshStandardMaterial({ map: createNaturalFieldTex('#69503b', '#523c2a', '#487334'), roughness: 0.92 }));

    const patioStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdfd5c5, roughness: 0.88 }));
    const trimStoneMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf6efe4, roughness: 0.8 }));
    const concreteTowerMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.86 }));
    const barnWoodMat = markShared(new THREE.MeshStandardMaterial({ map: createBarnWoodTex(), roughness: 0.86 }));
    const farmHouseMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf3eadc, roughness: 0.84 }));
    const siloMetalMat = markShared(new THREE.MeshStandardMaterial({ map: createSiloMetalTex(), roughness: 0.45, metalness: 0.35 }));
    const steelMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.4 }));
    const hayMat = markShared(new THREE.MeshStandardMaterial({ map: createHayBaleTex(), roughness: 0.9 }));
    const greenhouseMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.42, roughness: 0.25, side: THREE.DoubleSide }));
    const soilBedMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.95 }));
    const plantBushMat = markShared(new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.78, flatShading: true }));
    const fieldCabbageMat = markShared(new THREE.MeshStandardMaterial({ color: 0x4d8c3a, roughness: 0.78, flatShading: true }));
    const veggieFruitMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
    const wheatStalkMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdca842, roughness: 0.85, flatShading: true }));

    // חומרי טרקטור חקלאי
    const tractorRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5, metalness: 0.25 }));
    const tireRubberMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));

    const roofTerracottaMat = markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#b34b2e', '#752713', '#cf6648'), roughness: 0.78 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#475569', '#1e293b', '#64748b'), roughness: 0.78 }));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3d6e29, roughness: 0.78, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x265425, roughness: 0.78, flatShading: true }));

    cachedRuralAssets = {
        unitBox, unitPlane, cylGeo, coneGeo, gableRoofGeo, greenhouseGeo, hayBaleGeo,
        plantBushGeo, veggieFruitGeo, fieldCabbageGeo, wheatClumpGeo, trunkGeo, oakCrownGeo, cypressCrownGeo,
        meadowMat, plowedFieldMat, wheatFieldMat, greenFieldMat, patioStoneMat, trimStoneMat,
        concreteTowerMat, barnWoodMat, farmHouseMat, siloMetalMat, steelMat, hayMat,
        greenhouseMat, soilBedMat, plantBushMat, fieldCabbageMat, veggieFruitMat, wheatStalkMat,
        tractorRedMat, tireRubberMat, roofTerracottaMat, roofSlateMat, trunkMat, oakMat, cypressMat
    };
    return cachedRuralAssets;
}

function buildBatchedInstances(group, geo, mat, items) {
    if (!items || items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        _dummy.position.set(it.x, it.y, it.z);
        _dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
        _dummy.scale.set(it.sx, it.sy, it.sz);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
    }
    group.add(im);
}
function addFarmStructure(group, colliders, footprints, x, z, w, h, d, wallMat, roofMat, rotate90, a) {
    const base = new THREE.Mesh(a.unitBox, a.patioStoneMat);
    base.scale.set(w + 1.4, 0.2, d + 1.8);
    base.position.set(x, 0.1, z);
    group.add(base);

    const wall = new THREE.Mesh(a.unitBox, wallMat);
    wall.scale.set(w, h, d);
    wall.position.set(x, 0.2 + h * 0.5, z);
    group.add(wall);
    colliders.push(new THREE.Box3().setFromObject(wall));
    footprints.push({ minX: x - w * 0.5 - 2.0, maxX: x + w * 0.5 + 2.0, minZ: z - d * 0.5 - 2.0, maxZ: z + d * 0.5 + 2.0 });

    const cornice = new THREE.Mesh(a.unitBox, a.trimStoneMat);
    cornice.scale.set(w + 0.45, 0.22, d + 0.45);
    cornice.position.set(x, 0.2 + h + 0.11, z);
    group.add(cornice);

    const roof = new THREE.Mesh(a.gableRoofGeo, roofMat);
    const roofH = Math.min(w, d) * 0.35;
    if (rotate90) {
        roof.scale.set(d + 0.6, roofH, w + 0.6);
        roof.rotation.y = Math.PI / 2;
    } else {
        roof.scale.set(w + 0.6, roofH, d + 0.6);
    }
    roof.position.set(x, 0.2 + h + 0.22, z);
    group.add(roof);
}

// טרקטור חקלאי תלת-ממדי ריאליסטי על השדה החרוש
function addFieldTractor(group, colliders, tx, tz, a) {
    const g = new THREE.Group();
    g.position.set(tx, 0.08, tz);
    g.rotation.y = 0.22;

    // שלדה וגוף מנוע קדמי
    const body = new THREE.Mesh(a.unitBox, a.tractorRedMat);
    body.scale.set(3.2, 0.95, 1.35);
    body.position.set(0.35, 1.15, 0);

    // תא נהג אחורי + גגון
    const cab = new THREE.Mesh(a.unitBox, a.steelMat);
    cab.scale.set(1.45, 1.35, 1.3);
    cab.position.set(-0.65, 2.15, 0);
    const cabRoof = new THREE.Mesh(a.unitBox, a.tractorRedMat);
    cabRoof.scale.set(1.65, 0.16, 1.5);
    cabRoof.position.set(-0.65, 2.88, 0);

    // אגזוז אנכי קדמי
    const exhaust = new THREE.Mesh(a.cylGeo, a.steelMat);
    exhaust.scale.set(0.08, 1.0, 0.08);
    exhaust.position.set(1.4, 2.05, 0.42);

    g.add(body, cab, cabRoof, exhaust);

    // גלגלים אחוריים גדולים + ג'אנטים
    [-0.95, 0.95].forEach(wz => {
        const rearTire = new THREE.Mesh(a.cylGeo, a.tireRubberMat);
        rearTire.rotation.x = Math.PI / 2;
        rearTire.scale.set(0.85, 0.45, 0.85);
        rearTire.position.set(-0.75, 0.85, wz);

        const rearRim = new THREE.Mesh(a.cylGeo, a.trimStoneMat);
        rearRim.rotation.x = Math.PI / 2;
        rearRim.scale.set(0.42, 0.47, 0.42);
        rearRim.position.set(-0.75, 0.85, wz);

        // גלגלים קדמיים קטנים
        const frontTire = new THREE.Mesh(a.cylGeo, a.tireRubberMat);
        frontTire.rotation.x = Math.PI / 2;
        frontTire.scale.set(0.5, 0.32, 0.5);
        frontTire.position.set(1.45, 0.5, wz * 0.85);

        g.add(rearTire, rearRim, frontTire);
    });

    group.add(g);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(tx, 1.5, tz), new THREE.Vector3(3.8, 3.0, 2.4)));
}

export function buildRuralSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getRuralAssets();
    const variant = Math.abs(gx * 3 + gz * 5 + idx) % 4;
    const footprints = [];

    const meadow = new THREE.Mesh(a.unitPlane, a.meadowMat);
    meadow.scale.set(75, 75, 1);
    meadow.rotation.x = -Math.PI / 2;
    meadow.position.set(bx, 0.06, bz);
    group.add(meadow);

    const concreteCyls = [];
    const concreteCones = [];
    const silos = [];
    const siloCaps = [];
    const hayBales = [];
    const soilBeds = [];
    const ghBushes = [];
    const ghVeggies = [];
    const fieldCabbages = [];
    const wheatStalks = [];

    if (variant === 0) {
        // 1. משק חקלאי: אסם עץ + ממגורת תבואה + שדה חרוש עם טרקטור פעיל!
        const field = new THREE.Mesh(a.unitPlane, a.plowedFieldMat);
        field.scale.set(48, 22, 1);
        field.rotation.x = -Math.PI / 2;
        field.position.set(bx, 0.08, bz + 12);
        group.add(field);
        footprints.push({ minX: bx - 25, maxX: bx + 25, minZ: bz, maxZ: bz + 24 });

        addFieldTractor(group, colliders, bx - 6, bz + 12, a);

        addFarmStructure(group, colliders, footprints, bx - 7, bz - 12, 14.5, 4.8, 9.6, a.barnWoodMat, a.roofSlateMat, false, a);

        const sx = bx + 6.5, sz = bz - 12, sh = 12.0, sr = 2.5;
        silos.push({ x: sx, y: sh * 0.5, z: sz, sx: sr, sy: sh, sz: sr });
        siloCaps.push({ x: sx, y: sh + 1.1, z: sz, sx: sr * 1.05, sy: 2.2, sz: sr * 1.05 });
        colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(sx, sh * 0.5, sz), new THREE.Vector3(sr * 2, sh, sr * 2)));
        footprints.push({ minX: sx - sr - 1.5, maxX: sx + sr + 1.5, minZ: sz - sr - 1.5, maxZ: sz + sr + 1.5 });

        [[15, -13, 0.3], [18, -10, 1.0]].forEach(([hx, hz, rot]) => {
            hayBales.push({ x: bx + hx, y: 1.0, z: bz + hz, ry: rot, sx: 1, sy: 1, sz: 1 });
        });

    } else if (variant === 1) {
        // 2. מגדל המים + שדה ירוק עם ירקות תלת-ממדיים צומחים מהאדמה!
        const field = new THREE.Mesh(a.unitPlane, a.greenFieldMat);
        field.scale.set(26, 46, 1);
        field.rotation.x = -Math.PI / 2;
        field.position.set(bx + 12, 0.08, bz);
        group.add(field);
        footprints.push({ minX: bx - 2, maxX: bx + 26, minZ: bz - 24, maxZ: bz + 24 });

        // שורות ירקות צומחים מתוך התלמים בשדה הירוק
        for (let vx = 1.5; vx <= 22.5; vx += 3.0) {
            for (let vz = -20.5; vz <= 20.5; vz += 1.65) {
                const jx = Math.sin(vx * 2.1 + vz) * 0.15;
                fieldCabbages.push({
                    x: bx + vx + jx,
                    y: 0.32,
                    z: bz + vz,
                    ry: (vx + vz) * 1.2,
                    sx: 1.15,
                    sy: 0.85,
                    sz: 1.15
                });
            }
        }

        const wx = bx - 13, wz = bz - 11;
        concreteCyls.push(
            { x: wx, y: 0.35, z: wz, sx: 3.2, sy: 0.7, sz: 3.2 },
            { x: wx, y: 5.5, z: wz, sx: 2.1, sy: 10.0, sz: 2.1 },
            { x: wx, y: 12.6, z: wz, sx: 4.5, sy: 4.2, sz: 4.5 }
        );
        concreteCones.push({ x: wx, y: 15.4, z: wz, sx: 4.7, sy: 1.4, sz: 4.7 });
        colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(wx, 7.5, wz), new THREE.Vector3(4.6, 15, 4.6)));
        footprints.push({ minX: wx - 4.0, maxX: wx + 4.0, minZ: wz - 4.0, maxZ: wz + 4.0 });

        addFarmStructure(group, colliders, footprints, bx - 13, bz + 12, 9.8, 3.8, 8.0, a.farmHouseMat, a.roofTerracottaMat, true, a);

    } else if (variant === 2) {
        // 3. חממות מלאות ב-4 שורות ירק (2 מכל צד) + שביל מעבר פתוח באמצע!
        addFarmStructure(group, colliders, footprints, bx - 12, bz - 13, 10.2, 3.9, 8.2, a.farmHouseMat, a.roofTerracottaMat, false, a);

        [-8.5, 8.5].forEach(ox => {
            const ghX = bx + ox;
            const ghZ = bz + 10;
            const gh = new THREE.Mesh(a.greenhouseGeo, a.greenhouseMat);
            gh.position.set(ghX, 0.08, ghZ);
            group.add(gh);

            // התנגשות רק על הדפנות הצדדיות של החממה — הכניסה והשביל המרכזי פתוחים למעבר!
            colliders.push(
                new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(ghX - 3.25, 1.65, ghZ), new THREE.Vector3(0.35, 3.3, 19)),
                new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(ghX + 3.25, 1.65, ghZ), new THREE.Vector3(0.35, 3.3, 19))
            );
            footprints.push({ minX: ghX - 4.4, maxX: ghX + 4.4, minZ: bz, maxZ: bz + 20 });

            // טקסטורת אדמה חרושה מתחת לחממה — בדיוק כמו מתחת לחסות
            const ghGround = new THREE.Mesh(a.unitPlane, a.plowedFieldMat);
            ghGround.scale.set(6.4, 18.6, 1);
            ghGround.rotation.x = -Math.PI / 2;
            ghGround.position.set(ghX, 0.08, ghZ);
            group.add(ghGround);

            // 5 שורות עגבניות עם סטייה עדינה וטבעית בדיוק כמו בחסות!
            [-2.35, -1.18, 0, 1.18, 2.35].forEach((bedX, bi) => {
                for (let pz = -8.4; pz <= 8.4; pz += 1.05) {
                    const jx = Math.sin(bedX * 2.1 + pz + ox) * 0.16;
                    const jz = Math.cos(pz * 1.9 + bi) * 0.1;
                    const sc = 0.9 + Math.abs(Math.sin(pz * 1.7 + bi * 2.1)) * 0.28;
                    const bushX = ghX + bedX + jx;
                    const bushZ = ghZ + pz + jz;
                    ghBushes.push({
                        x: bushX,
                        y: 0.42 * sc,
                        z: bushZ,
                        ry: pz * 2.3 + bi * 1.5,
                        sx: sc,
                        sy: sc * 0.95,
                        sz: sc
                    });
                    ghVeggies.push(
                        { x: bushX + 0.22 * sc, y: 0.52 * sc, z: bushZ + 0.14 * sc, sx: 1, sy: 1, sz: 1 },
                        { x: bushX - 0.2 * sc, y: 0.46 * sc, z: bushZ - 0.16 * sc, sx: 1, sy: 1, sz: 1 },
                        { x: bushX + 0.12 * sc, y: 0.62 * sc, z: bushZ - 0.2 * sc, sx: 1, sy: 1, sz: 1 },
                        { x: bushX - 0.16 * sc, y: 0.36 * sc, z: bushZ + 0.2 * sc, sx: 1, sy: 1, sz: 1 }
                    );
                }
            });
        });

    } else {
        // 4. שדה חיטה רחב עם חיטה עומדת בשורות + חבילות חציר ובית חווה
        const wheatField = new THREE.Mesh(a.unitPlane, a.wheatFieldMat);
        wheatField.scale.set(34, 46, 1);
        wheatField.rotation.x = -Math.PI / 2;
        wheatField.position.set(bx - 8, 0.08, bz);
        group.add(wheatField);
        footprints.push({ minX: bx - 26, maxX: bx + 10, minZ: bz - 24, maxZ: bz + 24 });

        for (let wx = -23; wx <= 7; wx += 2.5) {
            for (let wz = -20.5; wz <= 20.5; wz += 1.65) {
                const jx = Math.sin(wx * 3.1 + wz * 1.7) * 0.25;
                const hScale = 0.85 + Math.abs(Math.cos(wx + wz)) * 0.3;
                wheatStalks.push({
                    x: bx + wx + jx,
                    y: 0.45 * hScale,
                    z: bz + wz,
                    ry: (wx + wz) * 0.9,
                    sx: 1.1,
                    sy: hScale,
                    sz: 1.1
                });
            }
        }

        addFarmStructure(group, colliders, footprints, bx + 18, bz - 11, 9.6, 3.8, 7.8, a.farmHouseMat, a.roofTerracottaMat, true, a);

        [[16, 8, 0.4], [19.5, 11, 1.2], [16.5, 14, -0.3]].forEach(([hx, hz, rot]) => {
            hayBales.push({ x: bx + hx, y: 1.0, z: bz + hz, ry: rot, sx: 1, sy: 1, sz: 1 });
            footprints.push({ minX: bx + hx - 2.2, maxX: bx + hx + 2.2, minZ: bz + hz - 2.2, maxZ: bz + hz + 2.2 });
        });
    }

    const trunks = [], oaks = [], cypresses = [];
    const treeSpots = [
        [-23, -21], [2, -22], [23, -21],
        [-23,  21], [21, 21], [-22,  2]
    ];

    treeSpots.forEach(([ox, oz], i) => {
const jx = Math.sin(gx * 11.3 + i * 2.4) * 1.8;
const jz = Math.cos(gz * 15.7 + i * 1.7) * 1.8;
const tx = bx + ox + jx;
const tz = bz + oz + jz;
const pad = 2.8;
for (let f = 0; f < footprints.length; f++) {
const fp = footprints[f];
if (tx > fp.minX - pad && tx < fp.maxX + pad && tz > fp.minZ - pad && tz < fp.maxZ + pad) return;
}
trunks.push({ x: tx, y: 1.3, z: tz, sx: 1, sy: 1, sz: 1 });
if ((idx + i) % 3 === 0) {
cypresses.push({ x: tx, y: 4.0, z: tz, sx: 1, sy: 1, sz: 1 });
} else {
oaks.push({ x: tx, y: 3.6, z: tz, sx: 1, sy: 1, sz: 1 });
}
});
buildBatchedInstances(group, a.cylGeo, a.concreteTowerMat, concreteCyls);
buildBatchedInstances(group, a.coneGeo, a.concreteTowerMat, concreteCones);
buildBatchedInstances(group, a.cylGeo, a.siloMetalMat, silos);
buildBatchedInstances(group, a.coneGeo, a.roofSlateMat, siloCaps);
buildBatchedInstances(group, a.hayBaleGeo, a.hayMat, hayBales);
buildBatchedInstances(group, a.unitBox, a.soilBedMat, soilBeds);
buildBatchedInstances(group, a.plantBushGeo, a.plantBushMat, ghBushes);
buildBatchedInstances(group, a.veggieFruitGeo, a.veggieFruitMat, ghVeggies);
buildBatchedInstances(group, a.fieldCabbageGeo, a.fieldCabbageMat, fieldCabbages);
buildBatchedInstances(group, a.wheatClumpGeo, a.wheatStalkMat, wheatStalks);
buildBatchedInstances(group, a.trunkGeo, a.trunkMat, trunks);
buildBatchedInstances(group, a.oakCrownGeo, a.oakMat, oaks);
buildBatchedInstances(group, a.cypressCrownGeo, a.cypressMat, cypresses);
}
